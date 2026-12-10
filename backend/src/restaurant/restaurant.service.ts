import { BadRequestException, ConflictException, Injectable, ServiceUnavailableException, NotFoundException } from '@nestjs/common';
import { Prisma, ReservationStatus } from '@prisma/client';
import { PrismaService } from '../prisma.service';
import { CreateReservationDto, ManageReservationDto } from './dto';
import { randomBytes, createHash } from 'node:crypto';

@Injectable()
export class RestaurantService {
  constructor(private readonly db: PrismaService) {}

  menu(query?: string, category?: string) {
    return this.db.dish.findMany({
      where: {
        available: true, archivedAt: null,
        ...(query ? { name: { contains: query, mode: 'insensitive' as const } } : {}),
        ...(category ? { category: { name: { equals: category, mode: 'insensitive' as const } } } : {}),
      },
      include: { category: true },
      orderBy: [{ category: { sortOrder: 'asc' } }, { name: 'asc' }],
    });
  }

  hours() { return this.db.openingHours.findMany({ orderBy: { dayOfWeek: 'asc' } }); }

  private tokenHash(token: string) { return createHash('sha256').update(token).digest('hex'); }

  async manage(input: ManageReservationDto) {
    const row = await this.db.reservation.findUnique({ where: { managementTokenHash: this.tokenHash(input.token) }, select: { id: true, startsAt: true, partySize: true, status: true, guestName: true } });
    if (!row) throw new NotFoundException('Reservation not found.');
    return row;
  }

  async cancel(input: ManageReservationDto) {
    const result = await this.db.reservation.updateMany({ where: { managementTokenHash: this.tokenHash(input.token), status: { in: ['PENDING', 'CONFIRMED'] } }, data: { status: 'CANCELLED' } });
    if (!result.count) throw new NotFoundException('Active reservation not found.');
    return { status: 'CANCELLED' };
  }

  async reserve(input: CreateReservationDto) {
    const startsAt = new Date(input.startsAt);
    const now = Date.now();
    if (!Number.isFinite(startsAt.getTime()) || startsAt.getTime() < now + 60 * 60 * 1000) {
      throw new BadRequestException('Choose a time at least one hour in the future.');
    }
    if (startsAt.getTime() > now + 90 * 24 * 60 * 60 * 1000) {
      throw new BadRequestException('Reservations open 90 days in advance.');
    }
    const timeZone = process.env.RESTAURANT_TIME_ZONE ?? 'UTC';
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).formatToParts(startsAt);
    const part = (type: string) => parts.find((item) => item.type === type)?.value;
    const weekday = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(part('weekday') ?? '');
    const minute = Number(part('minute'));
    if (minute !== 0 && minute !== 30) {
      throw new BadRequestException('Choose a half-hour reservation slot.');
    }
    const hours = await this.db.openingHours.findUnique({ where: { dayOfWeek: weekday } });
    if (!hours) throw new ServiceUnavailableException('Reservations are not configured for this day.');
    const localTime = `${part('hour')}:${part('minute')}`;
    if (hours.closed || !hours.opensAt || !hours.closesAt || localTime < hours.opensAt || localTime >= hours.closesAt) {
      throw new BadRequestException('Choose a time during opening hours.');
    }
    const managementToken = randomBytes(32).toString('hex');
    const active: ReservationStatus[] = ['PENDING', 'CONFIRMED'];
    try {
      const reservation = await this.db.$transaction(async (tx) => {
        const existing = await tx.reservation.aggregate({
          where: { startsAt, status: { in: active } },
          _sum: { partySize: true },
        });
        if ((existing._sum.partySize ?? 0) + input.partySize > 30) {
          throw new ConflictException('This time is fully booked.');
        }
        return tx.reservation.create({ data: {
          guestName: input.guestName.trim(),
          guestEmail: input.guestEmail.toLowerCase().trim(),
          guestPhone: input.guestPhone?.trim(),
          partySize: input.partySize,
          startsAt,
          notes: input.notes?.trim(),
          managementTokenHash: this.tokenHash(managementToken),
        } });
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
      return { id: reservation.id, status: reservation.status, startsAt: reservation.startsAt, managementToken };
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034') {
        throw new ConflictException('This slot changed. Please try again.');
      }
      throw error;
    }
  }
}

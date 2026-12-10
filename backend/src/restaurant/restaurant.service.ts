import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { Prisma, ReservationStatus } from '@prisma/client';
import { PrismaService } from '../prisma.service';
import { CreateReservationDto } from './dto';

@Injectable()
export class RestaurantService {
  constructor(private readonly db: PrismaService) {}

  menu(query?: string, category?: string) {
    return this.db.dish.findMany({
      where: {
        available: true,
        ...(query ? { name: { contains: query, mode: 'insensitive' as const } } : {}),
        ...(category ? { category: { name: { equals: category, mode: 'insensitive' as const } } } : {}),
      },
      include: { category: true },
      orderBy: [{ category: { sortOrder: 'asc' } }, { name: 'asc' }],
    });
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
    if (startsAt.getUTCMinutes() !== 0 && startsAt.getUTCMinutes() !== 30) {
      throw new BadRequestException('Choose a half-hour reservation slot.');
    }
    const active: ReservationStatus[] = ['PENDING', 'CONFIRMED'];
    try {
      return await this.db.$transaction(async (tx) => {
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
        } });
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034') {
        throw new ConflictException('This slot changed. Please try again.');
      }
      throw error;
    }
  }
}

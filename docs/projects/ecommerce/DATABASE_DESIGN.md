# Urban Experience — database design

Models in `backend/prisma/schema.prisma`: StoreCategory, StoreProduct, StoreProductImage, StoreCart, StoreCartItem, StoreOrder, StoreOrderItem. Prices are integer cents; SKU and slug are unique; cart token is stored only as a hash; order items snapshot SKU/name/unit price/line total. Order and payment state are separate. Migration is applied locally.

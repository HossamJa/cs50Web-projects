from django.contrib.auth.models import AbstractUser
from django.db import models
from django.urls import reverse

CATEGORY_CHOICES = [
    ('ELEC', 'Electronics'),      # Gadgets, Laptops, Phones
    ('HOME', 'Home & Garden'),    # Furniture, Decor, Appliances
    ('FASH', 'Fashion'),          # Clothing, Shoes, Accessories
    ('TOYS', 'Toys & Hobbies'),   # Games, Action Figures, Crafts
    ('SPOR', 'Sporting Goods'),   # Fitness Equipment, Outdoor Gear
    ('COLL', 'Collectibles'),     # Rare Cards, Memorabilia, Art
    ('AUTO', 'Motors'),           # Cars, Motorcycles, Parts
    ('BOOK', 'Books & Media'),    # Books, Movies, Music
    ('JWEL', 'Jewelry & Watches'),# Fine Jewelry, Luxury Timepieces
    ('ANTI', 'Antiques'),         # Vintage Furniture, Rare Artifacts
    ('OTHR', 'Other'),            # Miscellaneous items
]

class User(AbstractUser):
    pass


class AuctionListing(models.Model):
    title = models.CharField(max_length=120)
    description = models.TextField()
    start_bid = models.DecimalField(max_digits=10, decimal_places=2)
    image_url = models.URLField(blank=True, null=True)
    category = models.CharField(max_length=32, choices=CATEGORY_CHOICES, default='OTHR')
    create_datetime = models.DateTimeField(auto_now_add=True)
    active = models.BooleanField(default=True)
    
    # Relationships
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="listings")
    watchlist = models.ManyToManyField(User, related_name="watchlist", blank=True)
    winner = models.ForeignKey(User, on_delete=models.SET_NULL, related_name="won_auctions", null=True, blank=True)

    @property
    def current_price(self):
        highest_bid = self.bid_set.order_by('-bid').first()
        if highest_bid:
            return highest_bid.bid
        return self.start_bid

    def get_absolute_url(self):
        return reverse('listing_detail', kwargs={'pk': self.pk})

    def __str__(self):
        return self.title


class Bid(models.Model):
    bid = models.DecimalField(max_digits=10, decimal_places=2)
    datetime = models.DateTimeField(auto_now_add=True)
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    listing = models.ForeignKey(AuctionListing, on_delete=models.CASCADE)


class Comment(models.Model):
    content = models.TextField()
    create_date = models.DateField(auto_now_add=True)
    listing = models.ForeignKey(AuctionListing, on_delete=models.CASCADE)
    user = models.ForeignKey(User, on_delete=models.CASCADE)

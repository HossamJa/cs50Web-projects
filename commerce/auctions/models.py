from django.contrib.auth.models import AbstractUser
from django.db import models
from django.urls import reverse


class User(AbstractUser):
    pass


class AuctionListing(models.Model):
    title = models.CharField(max_length=120)
    description = models.TextField()
    start_bid = models.DecimalField(max_digits=10, decimal_places=2)
    image_url = models.URLField()
    category = models.CharField(max_length=32)
    create_datetime = models.DateTimeField(auto_now_add=True)
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    watchlist = models.ManyToManyField(User, related_name="watchlist", blank=True)
    
    @property
    def current_price(self):
        highest_bid = self.bid_set.order_by('-bid').first()
        if highest_bid:
            return highest_bid.bid
        return self.start_bid

    def get_absolute_url(self):
        return reverse('listing_detail', kwargs={'pk': self.pk})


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

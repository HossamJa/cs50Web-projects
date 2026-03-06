from django.contrib.auth import authenticate, login, logout
from django.db import IntegrityError
from django.http import HttpResponse, HttpResponseRedirect
from django.shortcuts import render, redirect
from django.urls import reverse

from .models import User, AuctionListing, Bid, Comment
from .forms import NewListingForm, BidForm, CommentForm


def index(request):
    listings = AuctionListing.objects.all()
    return render(request, "auctions/index.html", {"listings": listings})


def login_view(request):
    if request.method == "POST":

        # Attempt to sign user in
        username = request.POST["username"]
        password = request.POST["password"]
        user = authenticate(request, username=username, password=password)

        # Check if authentication successful
        if user is not None:
            login(request, user)
            return HttpResponseRedirect(reverse("index"))
        else:
            return render(request, "auctions/login.html", {
                "message": "Invalid username and/or password."
            })
    else:
        return render(request, "auctions/login.html")


def logout_view(request):
    logout(request)
    return HttpResponseRedirect(reverse("index"))


def register(request):
    if request.method == "POST":
        username = request.POST["username"]
        email = request.POST["email"]

        # Ensure password matches confirmation
        password = request.POST["password"]
        confirmation = request.POST["confirmation"]
        if password != confirmation:
            return render(request, "auctions/register.html", {
                "message": "Passwords must match."
            })

        # Attempt to create new user
        try:
            user = User.objects.create_user(username, email, password)
            user.save()
        except IntegrityError:
            return render(request, "auctions/register.html", {
                "message": "Username already taken."
            })
        login(request, user)
        return HttpResponseRedirect(reverse("index"))
    else:
        return render(request, "auctions/register.html")


def new_listing(request):

    if request.method == 'POST':

        form = NewListingForm(request.POST)

        if form.is_valid():
            listing = form.save(commit=False)
            listing.user = request.user
            listing.save()

            return redirect('index') # redirect to the New Created listing
    else:
        form = NewListingForm()
    
    return render(request, 'auctions/new_listing.html', {'form': form})


def listing_detail(request, pk):

    listing = AuctionListing.objects.get(pk=pk)
    bids = Bid.objects.filter(listing=listing.pk).count()
    comments = Comment.objects.filter(listing=listing.pk).all()
    bidform = BidForm()
    commentform = CommentForm()

    if request.method == 'POST':
        if 'add_watchlist' in request.POST:
            listing.watchlist.add(request.user)
        elif 'remove_watchlist' in request.POST:
            listing.watchlist.remove(request.user)
        elif ''

        return redirect('listing_detail', pk=listing.pk)
    
    is_watching = False
    if request.user.is_authenticated:
        is_watching = listing.watchlist.filter(id=request.user.id).exists()  
    
    return render(request, 'auctions/listing_page.html',
                  {
                      "listing": listing,
                      "bids": bids,
                      "comments": comments,
                      "watchlisted": is_watching,
                      "bidform": bidform,
                      "commentform": commentform,
                  })
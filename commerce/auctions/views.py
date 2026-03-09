from django.contrib.auth import authenticate, login, logout
from django.db import IntegrityError
from django.http import HttpResponse, HttpResponseRedirect
from django.shortcuts import render, redirect
from django.urls import reverse
from django.contrib import messages
from django.contrib.auth.decorators import login_required

from .models import User, AuctionListing, Bid, Comment, CATEGORY_CHOICES
from .forms import NewListingForm, BidForm, CommentForm


def index(request):
    listings = AuctionListing.objects.filter(active=True).order_by('-create_datetime')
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


@login_required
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

    if request.method == 'POST':
        if 'add_watchlist' in request.POST:
            listing.watchlist.add(request.user)
        elif 'remove_watchlist' in request.POST:
            listing.watchlist.remove(request.user)
        elif 'place_bid' in request.POST:
            
            bidform = BidForm(request.POST)
           
            if bidform.is_valid():

                user_bid = bidform.cleaned_data['bid']
                
                has_bids = listing.bid_set.exists()
                
                if has_bids and user_bid <= listing.current_price:
                    messages.error(request, "Bid must be greater than the current highest bid.")
                
                elif not has_bids and user_bid < listing.start_bid:
                    messages.error(request, "Bid must be at least as large as the starting bid.")
                
                else:
                    bid = bidform.save(commit=False)
                    bid.user = request.user
                    bid.listing = listing
                    bid.save()
                    messages.success(request, "Your Bid is placed successfully.")
            else:
                messages.error(request, "Please enter a valid numeric bid.")    
        
        elif 'close_auction' in request.POST:
            if listing.user == request.user:
                highest_bid = Bid.objects.filter(listing=listing).order_by('-bid').first()
                if highest_bid:
                    listing.winner = highest_bid.user
                    messages.success(request, f"Auction closed. Winner is {highest_bid.user.username}.")
                else:
                    listing.winner = None 
                    messages.info(request, "Auction closed with no bids.")

                listing.active = False
                listing.save()
            else:
                messages.error(request, "You do not have permission to close this auction.")
        elif 'add_comment' in request.POST:

            commentform = CommentForm(request.POST)
            
            if commentform.is_valid():
                comment = commentform.save(commit=False)
                comment.user = request.user
                comment.listing = listing

                comment.save()
                
        return redirect('listing_detail', pk=listing.pk)
    
    is_watching = False
    if request.user.is_authenticated:
        is_watching = listing.watchlist.filter(id=request.user.id).exists()  
    
    bidform = BidForm()
    commentform = CommentForm()

    return render(request, 'auctions/listing_page.html',
                  {
                      "listing": listing,
                      "bids": bids,
                      "comments": comments,
                      "watchlisted": is_watching,
                      "bidform": bidform,
                      "commentform": commentform,
                  })


@login_required
def watchlist(request):
    return render(request, 'auctions/watchlist.html')


def categories(request):
    return render(request, 'auctions/categories.html', {"categories": CATEGORY_CHOICES})

def category(request, ctgry_name):
    listings = AuctionListing.objects.filter(category=ctgry_name).all()
    
    for ctgry in CATEGORY_CHOICES:
        if ctgry[0] == ctgry_name:
            ctgry_title = ctgry[1]
    
    return render(request, 'auctions/category_page.html', {
            "category": ctgry_title,
            "category_listings": listings
        })

@login_required 
def won_listings(request):
    listings_won = AuctionListing.objects.filter(active=False, winner=request.user)

    return render(request, "auctions/won_listings.html", {
        "listings": listings_won
    })


def custom_page_not_found_view(request, exception):
    return render(request, '404.html', status=404)

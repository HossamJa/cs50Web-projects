import json
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.decorators import login_required
from django.db import IntegrityError
from django.core.paginator import Paginator
from django.http import HttpResponse, HttpResponseRedirect, JsonResponse
from django.shortcuts import render
from django.urls import reverse

from .models import User, Post, Follow


def index(request):
    return render(request, "network/index.html")

@login_required
def create_post(request):

    # POST method check
    if request.method != "POST":
        return JsonResponse({"error": "POST request required."}, status=400)
    
    # Check if request is actually JSON
    if request.content_type != "application/json":
        return JsonResponse({"error": "JSON required."}, status=400)
    
    # No JSON Error Handling
    try:
        # Getting the post content
        post_data = json.loads(request.body)
        post_text = post_data.get("post_text")
    except json.JSONDecodeError:
        return JsonResponse({"error": "Invalid JSON."}, status=400)

    # Empty Post Content Check
    if not post_text or post_text.strip() == "":
        return JsonResponse({
            "error": "Post Cannot be empty!"
        }, status=400)
    
    # Post content length validation 
    if len(post_text) > 1000:
        return JsonResponse({"error": "Post too long."}, status=400)
    
    # Create the post
    post = Post.objects.create(
        user=request.user,
        body_text=post_text,
    )
    
    # Return sucess meassage and the created post data
    return JsonResponse({
        "message": "Post published successfully.",
        "post": post.serialize()
    }, status=201)


def posts(request, page):

    if page == 'index':
        posts = Post.objects.all()

    elif page == 'following':
        
        # Authentication Check
        if not request.user.is_authenticated:
            return JsonResponse({"error": "Login required."}, status=403)
        
        posts = Post.objects.filter(
            user__in=request.user.following.values_list('following', flat=True)
        )

    else:
        return JsonResponse({"error": "Invalid page."}, status=400)

    # Pagination
    page_number = request.GET.get('page', 1)
    paginator = Paginator(posts, 10)

    page_obj = paginator.get_page(page_number)

    return JsonResponse({
        "posts": [post.serialize() for post in page_obj],
        "has_next": page_obj.has_next(),
        "has_previous": page_obj.has_previous(),
        "page_number": page_obj.number,
        "total_pages": paginator.num_pages
    })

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
            return render(request, "network/login.html", {
                "message": "Invalid username and/or password."
            })
    else:
        return render(request, "network/login.html")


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
            return render(request, "network/register.html", {
                "message": "Passwords must match."
            })

        # Attempt to create new user
        try:
            user = User.objects.create_user(username, email, password)
            user.save()
        except IntegrityError:
            return render(request, "network/register.html", {
                "message": "Username already taken."
            })
        login(request, user)
        return HttpResponseRedirect(reverse("index"))
    else:
        return render(request, "network/register.html")

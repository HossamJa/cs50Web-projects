import json
from django.core.exceptions import ValidationError
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.decorators import login_required
from django.db import IntegrityError
from django.core.paginator import Paginator
from django.http import HttpResponseRedirect, JsonResponse
from django.shortcuts import render, get_object_or_404
from django.urls import reverse
from .models import User, Post, Follow, Reaction, Comment


def index(request):
    return render(request, "network/index.html")

@login_required
def create_post(request):

    if request.method != "POST":
        return JsonResponse({"error": "POST request required."}, status=400)

    try:
        post_text = is_valid_content('post', request)

        post = Post.objects.create(
            user=request.user,
            body_text=post_text,
        )

        return JsonResponse({
            "message": "Post published successfully.",
            "post": post.serialize()
        }, status=201)

    except ValidationError as e:
        return JsonResponse({"error": str(e)}, status=400)


def posts(request, page, profile_id=None):

    if page == 'index':
        posts = Post.objects.all()

    elif page == 'following':
        
        # Authentication Check
        if not request.user.is_authenticated:
            return JsonResponse({"error": "Login required."}, status=403)
        
        posts = Post.objects.filter(
            user__in=request.user.following.values_list('following', flat=True)
        )
    elif page == 'profile':
        user_id = request.GET.get('user_id')
        posts = Post.objects.filter(user__id=user_id)

    else:
        return JsonResponse({"error": "Invalid page."}, status=400)

    # Pagination
    page_number = request.GET.get('page', 1)
    paginator = Paginator(posts, 10)

    page_obj = paginator.get_page(page_number)
    
    posts_list = []

    liked_post_ids = set()
    if request.user.is_authenticated:
        # Get all liked post IDs in one query
        liked_post_ids = set(
            Reaction.objects.filter(user=request.user)
            .values_list('post_id', flat=True)
        )

    for post in page_obj:
        post_data = post.serialize()
        post_data['liked'] = post.id in liked_post_ids
        posts_list.append(post_data)
        
    return JsonResponse({
        "posts": posts_list,
        "has_next": page_obj.has_next(),
        "has_previous": page_obj.has_previous(),
        "page_number": page_obj.number,
        "total_pages": paginator.num_pages
    })


@login_required
def profile_page(request, user_id):

    user = get_object_or_404(User, pk=user_id) # handels user not found

    is_following =  Follow.objects.filter(
        follower=request.user,
        following_id=user_id
    ).exists()
    return render(request, "network/user_profile.html", {
            'id' : user_id,
            'username': user.username,
            'profile_data': user.profile_data(),
            'following' : is_following
        })

@login_required
def follow_toggle(request, user_id):

    if request.method != "POST":
        return JsonResponse({"error": "POST required"}, status=400)

    target_user = User.objects.get(pk=user_id)

    if target_user == request.user:
        return JsonResponse({"error": "You cannot follow yourself"}, status=400)

    follow, created = Follow.objects.get_or_create(
        follower=request.user,
        following=target_user
    )

    if not created:
        follow.delete()
        following = False
    else:
        following = True

    return JsonResponse({
        "following": following,
        "followers_count": target_user.followers.count()
    })

@login_required
def following(request):
    return render(request, 'network/following.html')

@login_required
def edit_post(request, post_id):

    if request.method != "PUT":
        return JsonResponse({"error": "PUT request required."}, status=400)

    try:
        post_text = is_valid_content('post', request)

        post = Post.objects.get(id=post_id)

        # ownership check
        if post.user != request.user:
            return JsonResponse({"error": "Not allowed."}, status=403)

        post.body_text = post_text
        post.save()

        return JsonResponse({
            "message": "Post updated successfully."
        }, status=200)

    except ValidationError as e:
        return JsonResponse({"error": str(e)}, status=400)
        
@login_required
def like_post(request, post_id):

    if request.method != "POST":
        return JsonResponse({"error": "POST required"}, status=400)

    post = get_object_or_404(Post, pk=post_id)

    like, created = Reaction.objects.get_or_create(
        user=request.user,
        post=post
    )

    if not created:
        like.delete()
        liked = False
    else:
        liked = True
    
    return JsonResponse({
        "liked": liked,
        "likes_count": post.serialize()['likes_count'] 
    })

@login_required
def add_comment(request, post_id):

    if request.method != "POST":
        return JsonResponse({"error": "POST required"}, status=400)
    
    try:
        post = get_object_or_404(Post, pk=post_id)
        
        comment_text = is_valid_content('comment', request)
        
        Comment.objects.create(
            user=request.user,
            post=post,
            body=comment_text
        )

        return JsonResponse({
            "comments_count": post.serialize()['comments_count'] 
        })
    
    except ValidationError as e:
        return JsonResponse({"error": str(e)}, status=400)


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

# Helper
def is_valid_content(type, request):

    if request.content_type != "application/json":
        raise ValidationError("JSON required.")

    try:
        data = json.loads(request.body)

        if type == 'post':
            content_text = data.get("post_text")
        elif type == 'comment':
            content_text = data.get("comment_text")

    except json.JSONDecodeError:
        raise ValidationError("Invalid JSON.")

    if not content_text or not content_text.strip():
        raise ValidationError("Content cannot be empty!")

    if len(content_text) > 1000:
        raise ValidationError("Content text too long.")

    return content_text

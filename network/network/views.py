import json
import random
from django.core.exceptions import ValidationError, ObjectDoesNotExist
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.decorators import login_required
from django.db import IntegrityError
from django.core.paginator import Paginator
from django.http import HttpResponseRedirect, JsonResponse
from django.shortcuts import render, get_object_or_404
from django.urls import reverse
from .models import User, Post, Follow, PostReaction, CommentReaction, Comment


def index(request):

    logged_user_data = user_data(request)

    if logged_user_data:
        return render(request, "network/index.html", {'logged_user_data':logged_user_data})
    
    return render(request, "network/index.html")

@login_required
def profile_page(request, user_id):

    user = get_object_or_404(User, pk=user_id) # handels user not found

    is_following =  Follow.objects.filter(
        follower=request.user,
        following_id=user_id
    ).exists()

    profile_user_data = {
            'id' : user_id,
            'username': user.username,
            'email': user.email,
            'bio': user.bio if user.bio else "",
            'photo_url' : user.photo.url if user.photo else None,
            'profile_color' : user.profile_color,
            'profile_data': user.profile_data(),
            'following' : is_following
        }
    
    logged_user_data = user_data(request)

    return render(request, "network/user_profile.html", {
        'profile_user_data': profile_user_data,
        'logged_user_data': logged_user_data
        })

@login_required
def following(request):

    logged_user_data = user_data(request)
    
    if logged_user_data:
        return render(request, 'network/following.html', {'logged_user_data':logged_user_data})
    
    return render(request, 'network/following.html')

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
def edit_profile(request, user_id):
    if request.method != "POST":
        return JsonResponse({"error": "POST request required."}, status=400)

    user = User.objects.get(id=user_id)

    if user != request.user:
        return JsonResponse({"error": "Not allowed."}, status=403)

    uploaded_photo = request.FILES.get('photo')
    new_username = request.POST.get('username')
    new_bio = request.POST.get('bio')
    new_email = request.POST.get('email')

    old_password = request.POST.get('old_password')

    if not new_username or not new_email:
        return JsonResponse({"error": "Username or Email cannot be empty!"}, status=400)
    
    if len(new_username) < 3:
        return JsonResponse({"error": "Username too short"}, status=400)
    if len(new_bio) > 300:
        return JsonResponse({"error": "Bio is more than 300 characters"}, status=400)
    if User.objects.exclude(id=user.id).filter(username=new_username).exists():
        return JsonResponse({"error": "Username already taken"}, status=400)  
  
    color = request.POST.get('color')

    try:
        if color:
            user.profile_color = color

        if uploaded_photo:
            if user.photo:
                user.photo.delete(save=False)
            user.photo = uploaded_photo

        user.username = new_username
        user.bio = new_bio.strip()
        user.email = new_email

        if old_password:
            auth = authenticate(request, username=request.user.username, password=old_password)
            if auth is None:
                return JsonResponse({"error": "Invalid Old Password"}, status=403)
            
            new_password = request.POST.get('new_password')
            confirm_password = request.POST.get('confirm_password')

            if new_password != confirm_password:
                return JsonResponse({"error": "New Password and Confirm Password must match!"}, status=400)
            
            user.set_password(new_password)

        user.save()
        
        return JsonResponse({"message": "Profile Updated Successfully."}, status=200)
    
    except ValidationError as e:
        return JsonResponse({"error": str(e)}, status=400)

@login_required
def create_post(request):

    if request.method != "POST":
        return JsonResponse({"error": "POST request required."}, status=400)

    try:
        post_text = is_valid_content(request)
        post_image = request.FILES.get('image')

        post = Post.objects.create(
            user=request.user,
            body_text=post_text,
            image=post_image
        )

        return JsonResponse({
            "message": "Post published successfully.", 
            "post": post.serialize()
        }, status=201)

    except ValidationError as e:
        return JsonResponse({"error": str(e)}, status=400)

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
    liked_comment_ids = set()

    if request.user.is_authenticated:
        # Get all liked post IDs 
        liked_post_ids = set(
            PostReaction.objects.filter(user=request.user)
            .values_list('post_id', flat=True)
        )

        # Get all liked comment IDs
        liked_comment_ids = set(
            CommentReaction.objects.filter(user=request.user)
            .values_list('comment_id', flat=True)
        )

    for post in page_obj:
        post_data = post.serialize()
        post_data['liked'] = post.id in liked_post_ids
        post_data["replies"] = get_comments_tree(
            post.comments.all(),
            liked_comment_ids
        )
        posts_list.append(post_data)
        
    return JsonResponse({
        "posts": posts_list,
        "has_next": page_obj.has_next(),
        "has_previous": page_obj.has_previous(),
        "page_number": page_obj.number,
        "total_pages": paginator.num_pages
    })

@login_required
def delete_content(request, content_type, content_id):
    if request.method != "POST":
        return JsonResponse({"error": "POST request required."}, status=400)
    try:
        if content_type == 'post':
            content = Post.objects.get(id=content_id)
        elif content_type == 'comment':
            content = Comment.objects.get(id=content_id)
        else:
            return JsonResponse({"error": "Invalid Content Type!"}, status=400)

        # ownership check
        if content.user != request.user:
            return JsonResponse({"error": "Not allowed."}, status=403)
        
        # Delete the content
        content.delete()

        return JsonResponse({
            "message": f"{content_type.capitalize()} has been deleted."
        }, status=200)
    except ObjectDoesNotExist:
        return JsonResponse({"error": "Content not found."}, status=404)
    except ValidationError as e:
        return JsonResponse({"error": str(e)}, status=400)

@login_required
def edit_content(request, content_type, content_id):

    if request.method != "PUT":
        return JsonResponse({"error": "PUT request required."}, status=400)

    try:

        content_text = is_valid_content(request)
        
        if content_type == 'post':
            content = Post.objects.get(id=content_id)
        elif content_type == 'comment':
            content = Comment.objects.get(id=content_id)
        else:
            return JsonResponse({"error": "Invalid Content Type!"}, status=400)

        # ownership check
        if content.user != request.user:
            return JsonResponse({"error": "Not allowed."}, status=403)

        content.body_text = content_text
        content.save()

        return JsonResponse({
            "message": f"{content_type.capitalize()} updated successfully."
        }, status=200)
    
    except ObjectDoesNotExist:
        return JsonResponse({"error": "Content not found."}, status=404)
    except ValidationError as e:
        return JsonResponse({"error": str(e)}, status=400)

@login_required
def like_content(request, content_type, content_id):

    if request.method != "POST":
        return JsonResponse({"error": "POST required"}, status=400)

    if content_type == 'post':
        content = get_object_or_404(Post, pk=content_id)

        like, created = PostReaction.objects.get_or_create(
            user=request.user,
            post=content
        )
    elif content_type == 'comment':
        content = get_object_or_404(Comment, pk=content_id)

        like, created = CommentReaction.objects.get_or_create(
            user=request.user,
            comment=content
        )
    else:
        return JsonResponse({"error": "Invalid Content Type"}, status=400)

    if not created:
        like.delete()
        liked = False
    else:
        liked = True
    
    return JsonResponse({
        "liked": liked,
        "likes_count": content.likes.count() 
    })

@login_required
def add_comment(request, post_id):

    if request.method != "POST":
        return JsonResponse({"error": "POST required"}, status=400)

    try:
        post = get_object_or_404(Post, pk=post_id)
        
        comment_text = is_valid_content(request)
        comment_image = request.FILES.get('image')
        parent_id = request.POST.get("parent_id")
        parent = None
        
        if parent_id != 'null':
            parent = Comment.objects.get(pk=parent_id)


        comment = Comment.objects.create(
            user=request.user,
            post=post,
            parent=parent,
            body_text=comment_text,
            image=comment_image
        ) 

        return JsonResponse({
            "message": "Comment added",
            'comment': comment.serialize(),
        })

    except Exception as e: 
        return JsonResponse({"error": str(e)}, status=400)

@login_required
def users(request):

    user = request.user

    # IDs of users current user follows
    following_ids = list(
        user.following.values_list('following_id', flat=True)
    )

    # Users to follow (exclude self + already followed)
    users_to_follow = User.objects.exclude(
        id__in=following_ids + [user.id]
    )[:10]  # limit for performance

    # Users already followed
    following_users = User.objects.filter(
        id__in=following_ids
    )[:10]

    return JsonResponse({
        'users_to_follow': [
            {
                'id': u.id,
                'username': u.username,
                'photo': u.photo.url if u.photo else None,
                'profile_color': u.profile_color
            } for u in users_to_follow
        ],
        'following_users': [
            {
                'id': u.id,
                'username': u.username,
                'photo': u.photo.url if u.photo else None,
                'profile_color': u.profile_color
            } for u in following_users
        ]
    })

# Helper 
def is_valid_content(request):

    if request.content_type == 'application/json':
        try:
            data = json.loads(request.body)
            content_text = data.get("body_text")
        except json.JSONDecodeError:
            return JsonResponse({"error": "Invalid JSON"}, status=400)
    else:
        content_text = request.POST.get("body_text")

    if not content_text or not content_text.strip():
        raise ValidationError("Content cannot be empty!")

    if len(content_text) > 1000:
        raise ValidationError("Content text too long.")

    return content_text

def get_comments_tree(root_comments, liked_comment_ids):

    post_ids = set(c.post_id for c in root_comments)

    all_comments = Comment.objects.filter(post_id__in=post_ids)

    comment_dict = {}

    for c in all_comments:
        comment_dict[c.id] = {
            **c.serialize(),
            "liked": c.id in liked_comment_ids,
            "replies": []
        }

    tree = []

    for c in all_comments:
        if c.parent_id:
            comment_dict[c.parent_id]["replies"].append(comment_dict[c.id])
        else:
            tree.append(comment_dict[c.id])

    return tree

def user_data(request):
    user_id = request.user.id
    
    if user_id:

        user = User.objects.get(pk=user_id)
        return {
                'id' : user_id,
                'username': user.username,
                'photo_url' : user.photo.url if user.photo else None,
                'profile_color' : user.profile_color,
            }
    else:
        return

def generate_color():

    hex_str = "0123456789ABCDEF"
    color = "#"

    for _ in range(6):
        color += random.choice(hex_str)

    return color

# Auth 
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
            user = User.objects.create_user(username, email, password, profile_color=generate_color())
            user.save()
        except IntegrityError:
            return render(request, "network/register.html", {
                "message": "Username already taken."
            })
        login(request, user)
        return HttpResponseRedirect(reverse("index"))
    else:
        return render(request, "network/register.html")

# Delete Account
@login_required
def delete_account(request):
    if request.method != "POST":
        return JsonResponse({"error": "POST request required."}, status=400)

    try:
        data = json.loads(request.body)
        password = data.get('password')

        user = request.user

        auth = authenticate(request, username=user.username, password=password)

        if auth is None:
            return JsonResponse({"error": "Incorrect password."}, status=403)

        logout(request)
        user.delete()

        return JsonResponse({
            "message": "Account deleted successfully."
        }, status=200)

    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)

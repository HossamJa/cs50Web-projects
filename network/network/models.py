from django.contrib.auth.models import AbstractUser
from django.db import models
from django.core.exceptions import ValidationError

class User(AbstractUser):
    photo = models.ImageField(upload_to='profile_photos/', blank=True, null=True)
    profile_color = models.CharField(max_length=7, default="#747474")     
    bio = models.TextField(blank=True, null=True)

    def profile_data(self):
        return {
            'followers_count': self.followers.count(),
            'following_count': self.following.count(),
            'posts_count': self.posts.count(),
        }

class Post(models.Model):
    user = models.ForeignKey("User", on_delete=models.CASCADE, related_name="posts")
    body_text = models.TextField()
    image = models.ImageField(upload_to='post_images/', blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']

    def serialize(self):
        return {
            "id": self.id,
            "user": self.user.username,
            "user_id": self.user.pk,
            "user_avatar": self.user.photo.url if self.user.photo else None,
            "user_color": self.user.profile_color,
            "body_text": self.body_text,
            "image": self.image.url if self.image else None, 
            "created_at": self.created_at.strftime("%b %d %Y, %I:%M %p"),
            "likes_count": self.likes.count(),
            "replies_count": self.comments.count(),
        }

    def __str__(self):
        return f"{self.user} - {self.body_text[:30]}"

class Comment(models.Model):
    user = models.ForeignKey("User", on_delete=models.CASCADE, related_name="comments")
    post = models.ForeignKey("Post", on_delete=models.CASCADE, related_name='comments')

    parent = models.ForeignKey(
        'self',
        null=True,
        blank=True,
        on_delete=models.CASCADE,
        related_name='replies'
    )

    body_text = models.TextField()
    image = models.ImageField(upload_to='comment_images/', blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ['-created_at']

    def serialize(self):
        return {
            "id": self.id,
            'post_id': self.post.id,
            "user": self.user.username,
            "user_id": self.user.pk,
            "user_avatar": self.user.photo.url if self.user.photo else None,
            "user_color": self.user.profile_color,
            "body_text": self.body_text,
            "image": self.image.url if self.image else None,
            "created_at": self.created_at.strftime("%b %d %Y, %I:%M %p"),
            "likes_count": self.likes.count(),
            "replies_count": self.replies.count(),
            "parent_id": self.parent.id if self.parent else None,
        }


class PostReaction(models.Model):
    user = models.ForeignKey("User", on_delete=models.CASCADE, related_name="post_likes")
    post = models.ForeignKey(Post, on_delete=models.CASCADE, related_name='likes')
    
    class Meta:
        unique_together = ('user', 'post')

class CommentReaction(models.Model):
    user = models.ForeignKey("User", on_delete=models.CASCADE, related_name="comment_likes")
    comment = models.ForeignKey(Comment, on_delete=models.CASCADE, related_name='likes')
    
    class Meta:
        unique_together = ('user', 'comment')

class Follow(models.Model):
    follower = models.ForeignKey("User", on_delete=models.CASCADE, related_name="following")
    following = models.ForeignKey("User", on_delete=models.CASCADE, related_name="followers")

    class Meta:
        unique_together = ('follower', 'following')

    def clean(self):
        if self.follower == self.following:
            raise ValidationError("Users cannot follow themselves.")

    def save(self, *args, **kwargs):
        self.clean()
        super().save(*args, **kwargs)


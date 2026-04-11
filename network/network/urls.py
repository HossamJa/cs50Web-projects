from django.urls import path

from . import views

urlpatterns = [
    path("", views.index, name="index"),
    path("login", views.login_view, name="login"),
    path("logout", views.logout_view, name="logout"),
    path("register", views.register, name="register"),
    path("create_post", views.create_post, name="create_post"),
    path("posts/<str:page>", views.posts, name="posts"),
    path('profile/<int:user_id>', views.profile_page, name="profile_page"),
    path('edit_profile/<int:user_id>', views.edit_profile, name="edit_profile"),
    path('follow/<int:user_id>', views.follow_toggle, name='follow_toggle'),
    path('following', views.following, name="following"),
    path('edit_content/<str:content_type>/<int:content_id>', views.edit_content, name="edit_content"),
    path('like/<str:content_type>/<int:content_id>', views.like_content, name="like"),
    path('comment/<int:post_id>', views.add_comment, name="comment"),
    path('delete/<str:content_type>/<int:content_id>', views.delete_content, name="delete"),
    path('delete_account', views.delete_account, name="delete_account"),
    path('users', views.users, name='users')
]

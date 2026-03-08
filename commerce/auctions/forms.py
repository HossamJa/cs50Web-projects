from django import forms
from .models import AuctionListing, Comment, Bid

class NewListingForm(forms.ModelForm):
    class Meta:
        model = AuctionListing
        fields = ['title', 'description', 'start_bid', 'image_url', 'category']
        widgets = {
            'title': forms.TextInput(attrs={
                'class': 'form-control rounded-pill px-4',
                'placeholder': 'What are you selling?'
            }),
            'description': forms.Textarea(attrs={
                'class': 'form-control rounded-4',
                'rows': 4,
                'placeholder': 'Tell buyers about the item, its condition, and any unique features...'
            }),
            'start_bid': forms.NumberInput(attrs={
                'class': 'form-control rounded-pill px-4',
                'placeholder': '0.00',
                'step': '0.01'
            }),
            'image_url': forms.URLInput(attrs={
                'class': 'form-control rounded-pill px-4',
                'placeholder': 'https://example.com/image.jpg'
            }),
            'category': forms.Select(attrs={
                'class': 'form-select rounded-pill px-4'
            }),
        }

class CommentForm(forms.ModelForm):
    class Meta:
        model = Comment
        fields = ['content']
        widgets = {
            'content': forms.Textarea(attrs={
                'class': 'form-control border-0 bg-light rounded-4',
                'rows': 3,
                'placeholder': 'Ask a question or leave a friendly comment...'
            }),
        }

class BidForm(forms.ModelForm):
    class Meta:
        model = Bid
        fields = ['bid']
        widgets = {
            'bid': forms.NumberInput(attrs={
                'class': 'form-control border-end-0',
                'placeholder': 'Enter bid amount',
                'step': '0.01'
            }),
        }

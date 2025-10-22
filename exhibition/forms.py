from django import forms
from .models import Feedback

class FeedbackForm(forms.ModelForm):
    class Meta:
        model = Feedback
        fields = ['name', 'project_description', 'phone_number']
        widgets = {
            'name': forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'Как вас зовут?'}),
            'project_description': forms.Textarea(attrs={'class': 'form-control', 'rows': 4, 'placeholder': 'Коротко опишите вашу идею или проект'}),
            'phone_number': forms.TextInput(attrs={'class': 'form-control', 'placeholder': '+7 (700) 123-45-67'}),
        }
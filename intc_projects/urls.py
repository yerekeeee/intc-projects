from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    path('', include('exhibition.urls')), # Подключаем URL-ы нашего приложения
]
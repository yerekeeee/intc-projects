from django.db import models

class Project(models.Model):
    name = models.CharField(max_length=200, verbose_name="Название проекта")
    authors = models.CharField(max_length=300, verbose_name="Авторы")
    description = models.TextField(verbose_name="Описание")
    demo_link = models.URLField(max_length=500, verbose_name="Ссылка на демо/репозиторий", blank=True, null=True)

    def __str__(self):
        return self.name

class Feedback(models.Model):
    name = models.CharField(max_length=100, verbose_name="Ваше имя")
    project_description = models.TextField(verbose_name="Описание вашего проекта/идеи")
    phone_number = models.CharField(max_length=20, verbose_name="Номер телефона")

    def __str__(self):
        return f"Отзыв от {self.name}"
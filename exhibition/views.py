from django.shortcuts import render, redirect
from .models import Project, Feedback
from .forms import FeedbackForm
from django.urls import reverse  # Импортируем reverse


def gallery_view(request):
    success_message = False  # Флаг для сообщения

    # --- Логика обработки формы обратной связи ---
    if request.method == 'POST':
        form = FeedbackForm(request.POST)
        if form.is_valid():
            form.save()
            # ! ИЗМЕНЕНИЕ: Редирект с параметром успеха !
            # Мы добавляем '?success=true' к URL
            # Используем reverse для правильного построения URL
            redirect_url = reverse('gallery') + '?success=true'
            return redirect(redirect_url)
            # return redirect('gallery') # Старый вариант
    else:
        form = FeedbackForm()
        # ! НОВОЕ: Проверяем, есть ли параметр успеха в GET-запросе
        if request.GET.get('success') == 'true':
            success_message = True  # Устанавливаем флаг

    # --- Логика получения данных для 3D-сцены ---
    projects = Project.objects.all()

    projects_data = []
    for project in projects:
        projects_data.append({
            'id': project.id,
            'name': project.name,
            'authors': project.authors,
            'description': project.description,
            'demo_link': project.demo_link
        })

    context = {
        'form': form,
        'projects_json': projects_data,
        # ! НОВОЕ: Передаем флаг в шаблон
        'show_success_modal': success_message
    }

    return render(request, 'exhibition/gallery.html', context)
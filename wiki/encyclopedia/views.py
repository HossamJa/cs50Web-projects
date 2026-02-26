from django.shortcuts import render, redirect
from .util import get_entry, save_entry, list_entries

from .forms import CreatePage
from markdown2 import markdown

import random


def index(request):

    return render(request, "encyclopedia/index.html", {
        "entries": list_entries()
    })

def entry(request, title):

    entry_content = get_entry(title)

    if entry_content is None:
        return render(request, "encyclopedia/not_found.html")
    
    return render(request, "encyclopedia/entry.html", {
        "entry_title": title,
        "entry_content": markdown(entry_content)
    })

def search(request):

    query = request.GET.get('q')

    entry_content = get_entry(query)

    if entry_content is None:
        entries = []

        for entry in list_entries():
            if query in entry:
                entries.append(entry)

        return render(request, "encyclopedia/search_results.html", {
            "query": query,
            "entries": entries
        })
    
    return render(request, "encyclopedia/entry.html", {
        "entry_title": query,
        "entry_content": entry_content
    })

def create_page(request):

    if request.method == 'POST':

        form = CreatePage(request.POST)

        if form.is_valid():

            title = form.cleaned_data['title']
            content = form.cleaned_data['content']
            entry_exist = get_entry(title)

            if entry_exist is not None:
                return render(request, "encyclopedia/new_page.html", {
                    "message": f"An encyclopedia entry already exists with the provided title '{title}'!",
                    "form": form
                })
            
            save_entry(title, content)

            return redirect('entry', title=title)
    else:
        form = CreatePage()
    return render(request, "encyclopedia/new_page.html", {
            'message': "",
            "form": form
        })

def edit_page(request, title):

    if request.method == "POST":

        new_form = CreatePage(request.POST)

        if new_form.is_valid():
            new_title = new_form.cleaned_data['title']
            new_content = new_form.cleaned_data['content']
            save_entry(new_title, new_content)
            
            return redirect('entry', title=title)

    entry_content = get_entry(title)    
    
    entry_data = {
        "title": title,
        "content": entry_content
    }

    form = CreatePage(entry_data)

    return render(request, 'encyclopedia/edit_page.html', {
            'title': title,
            'form': form,
            'message': ""
        })

def random_page(request):
    entries = list_entries()
    entry_title = random.choice(entries)
    return redirect('entry', title=entry_title)

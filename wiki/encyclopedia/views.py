from django.shortcuts import render
from .util import get_entry

from . import util


def index(request):

    return render(request, "encyclopedia/index.html", {
        "entries": util.list_entries()
    })

def entry(request, title):

    entry_content = get_entry(title)

    if entry_content is None:
        return render(request, "encyclopedia/not_found.html")
    
    return render(request, "encyclopedia/entry.html", {
        "entry_title": title,
        "entry_content": entry_content
    })

def search(request):

    query = request.GET.get('q')

    entry_content = get_entry(query)

    if entry_content is None:
        entries = []

        for entry in util.list_entries():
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
    
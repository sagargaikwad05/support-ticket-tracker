from django.contrib import admin
from .models import Ticket, TicketStatusHistory

admin.site.register(Ticket)
admin.site.register(TicketStatusHistory)
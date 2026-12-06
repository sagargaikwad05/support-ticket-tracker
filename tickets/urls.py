
from django.urls import path

from .views import (
    TicketCreateView,
    TicketListView,
    TicketDetailView,
    TicketAssignView,
    TicketStatusUpdateView,
    TicketDashboardView,
)

urlpatterns = [
    path("create/", TicketCreateView.as_view(), name="ticket-create"),
    path("", TicketListView.as_view(), name="ticket-list"),
    path("dashboard/", TicketDashboardView.as_view(), name="ticket-dashboard"),
    path("<int:pk>/assign/", TicketAssignView.as_view(), name="ticket-assign"),
    path("<int:pk>/status/", TicketStatusUpdateView.as_view(), name="ticket-status"),
    path("<int:pk>/", TicketDetailView.as_view(), name="ticket-detail"),
]

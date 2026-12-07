
from django.urls import path

from .views import (
    TicketCreateView,
    TicketListView,
    TicketDashboardView,
    TicketAssignView,
    TicketStatusUpdateView,
    TicketDetailView,
    AgentListView,
)

urlpatterns = [
    path("create/", TicketCreateView.as_view(), name="ticket-create"),
    path("", TicketListView.as_view(), name="ticket-list"),
    path("dashboard/", TicketDashboardView.as_view(), name="ticket-dashboard"),
    path("agents/", AgentListView.as_view(), name="agent-list"),
    path("<int:pk>/assign/", TicketAssignView.as_view(), name="ticket-assign"),
    path("<int:pk>/status/", TicketStatusUpdateView.as_view(), name="ticket-status"),
    path("<int:pk>/", TicketDetailView.as_view(), name="ticket-detail"),
]

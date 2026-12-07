
from django.db.models import Count, Q
from django.shortcuts import get_object_or_404

from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from accounts.models import User
from accounts.permissions import IsAdminRole

from .models import Ticket, TicketStatusHistory
from .serializers import TicketSerializer
from .permissions import IsAdminOrAssignedAgent


class TicketCreateView(generics.CreateAPIView):
    serializer_class = TicketSerializer
    permission_classes = [IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class TicketListView(generics.ListAPIView):
    serializer_class = TicketSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        if user.role == "ADMIN":
            queryset = Ticket.objects.all()
        elif user.role == "AGENT":
            queryset = Ticket.objects.filter(assigned_to=user)
        else:
            queryset = Ticket.objects.filter(created_by=user)

        ticket_status = self.request.query_params.get("status")
        category = self.request.query_params.get("category")
        priority = self.request.query_params.get("priority")

        if ticket_status:
            queryset = queryset.filter(status=ticket_status.upper())

        if category:
            queryset = queryset.filter(category=category.upper())

        if priority:
            queryset = queryset.filter(priority=priority.upper())

        return queryset.order_by("-created_at")


class TicketDetailView(generics.RetrieveAPIView):
    serializer_class = TicketSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        if user.role == "ADMIN":
            return Ticket.objects.all()
        elif user.role == "AGENT":
            return Ticket.objects.filter(assigned_to=user)

        return Ticket.objects.filter(created_by=user)


class AgentListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        agents = User.objects.filter(
            role="AGENT",
            is_active=True
        ).values(
            "id",
            "username",
            "first_name",
            "last_name",
            "email",
            "phone_number"
        )

        return Response(list(agents))


class TicketAssignView(APIView):
    permission_classes = [IsAdminRole]

    def post(self, request, pk):
        ticket = get_object_or_404(Ticket, pk=pk)
        agent_id = request.data.get("assigned_to_id")

        if not agent_id:
            return Response(
                {"error": "assigned_to_id is required"},
                status=status.HTTP_400_BAD_REQUEST
            )

        agent = get_object_or_404(
            User,
            id=agent_id,
            role="AGENT",
            is_active=True
        )

        ticket.assigned_to = agent
        ticket.save()

        return Response({
            "message": "Ticket assigned successfully",
            "ticket_id": ticket.id,
            "assigned_to": agent.username
        })


class TicketStatusUpdateView(APIView):
    permission_classes = [IsAuthenticated, IsAdminOrAssignedAgent]

    def patch(self, request, pk):
        ticket = get_object_or_404(Ticket, pk=pk)
        self.check_object_permissions(request, ticket)

        new_status = request.data.get("status")
        valid_statuses = Ticket.Status.values

        if new_status not in valid_statuses:
            return Response(
                {
                    "error": "Invalid status",
                    "valid_statuses": list(valid_statuses)
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        if request.user.role == "AGENT":
            allowed_statuses = ["IN_PROGRESS", "RESOLVED"]

            if new_status not in allowed_statuses:
                return Response(
                    {
                        "error": "Agents can only set IN_PROGRESS or RESOLVED"
                    },
                    status=status.HTTP_403_FORBIDDEN
                )

        old_status = ticket.status

        if old_status != new_status:
            ticket.status = new_status
            ticket.save()

            TicketStatusHistory.objects.create(
                ticket=ticket,
                old_status=old_status,
                new_status=new_status,
                changed_by=request.user
            )

        return Response({
            "message": "Ticket status updated successfully",
            "ticket_id": ticket.id,
            "old_status": old_status,
            "new_status": ticket.status
        })


class TicketDashboardView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user

        if user.role == "ADMIN":
            tickets = Ticket.objects.all()
        elif user.role == "AGENT":
            tickets = Ticket.objects.filter(assigned_to=user)
        else:
            tickets = Ticket.objects.filter(created_by=user)

        summary = tickets.aggregate(
            total=Count("id"),
            open=Count("id", filter=Q(status="OPEN")),
            in_progress=Count("id", filter=Q(status="IN_PROGRESS")),
            resolved=Count("id", filter=Q(status="RESOLVED")),
            closed=Count("id", filter=Q(status="CLOSED")),
            rejected=Count("id", filter=Q(status="REJECTED"))
        )

        return Response(summary)


import api from './api';

export const getTickets = async () => {
    const response = await api.get('/tickets/');
    return response.data;
};

export const createTicket = async (ticketData) => {
    const response = await api.post('/tickets/create/', ticketData);
    return response.data;
};

export const getTicketDetails = async (ticketId) => {
    const response = await api.get(`/tickets/${ticketId}/`);
    return response.data;
};

export const updateTicketStatus = async (ticketId, status) => {
    const response = await api.patch(
        `/tickets/${ticketId}/status/`,
        { status }
    );
    return response.data;
};

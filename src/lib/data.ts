import 'server-only';
import { apiRequest, ApiError } from './api';

export type Friend = { id: string; name: string; email: string };
export type FriendRequest = {
  id: string;
  requesterId: string;
  recipientId: string;
  requesterName: string;
  requesterEmail: string;
  recipientName: string;
  recipientEmail: string;
  status: 'pending' | 'accepted' | 'declined';
  createdAt: string;
};
export type LoanStatus =
  | 'proposed'
  | 'accepted'
  | 'transfer_reported'
  | 'active'
  | 'repayment_reported'
  | 'repaid'
  | 'declined'
  | 'cancelled';
export type LoanRecord = {
  id: string;
  borrowerId: string;
  borrowerName: string;
  borrowerEmail: string;
  lenderId: string;
  lenderName: string;
  lenderEmail: string;
  initiatedById: string;
  amountSatang: number;
  dueDate: string;
  purpose: string;
  status: LoanStatus;
  createdAt: string;
  updatedAt: string;
};
export type LoanEvent = {
  id: string;
  actorId: string;
  actorName: string;
  type: string;
  createdAt: string;
};
export type LoanIntent =
  | 'accept'
  | 'decline'
  | 'cancel'
  | 'mark_sent'
  | 'confirm_received'
  | 'mark_repaid'
  | 'confirm_repaid';

export async function listFriends(_userId?: string): Promise<Friend[]> {
  const { friends } = await apiRequest<{ friends: Friend[] }>('/api/friends');
  return friends;
}

export async function listFriendRequests(_userId?: string): Promise<FriendRequest[]> {
  const { requests } = await apiRequest<{ requests: FriendRequest[] }>('/api/friends/requests');
  return requests;
}

export async function listLoans(_userId?: string): Promise<LoanRecord[]> {
  const { loans } = await apiRequest<{ loans: LoanRecord[] }>('/api/loans');
  return loans;
}

export async function getLoan(
  _userId: string,
  loanId: string,
): Promise<(LoanRecord & { events: LoanEvent[] }) | null> {
  try {
    const { loan } = await apiRequest<{ loan: LoanRecord & { events: LoanEvent[] } }>(
      `/api/loans/${encodeURIComponent(loanId)}`,
    );
    return loan;
  } catch (error) {
    if (error instanceof ApiError && (error.status === 404 || error.status === 400)) {
      return null;
    }
    throw error;
  }
}

export async function sendFriendRequest(_userId: string, email: string): Promise<void> {
  await apiRequest<{ ok: true }>('/api/friends/requests', {
    method: 'POST',
    body: { email },
  });
}

export async function respondFriendRequest(
  _userId: string,
  requestId: string,
  decision: 'accept' | 'decline',
): Promise<void> {
  await apiRequest<{ ok: true }>(
    `/api/friends/requests/${encodeURIComponent(requestId)}/respond`,
    {
      method: 'POST',
      body: { decision },
    },
  );
}

export async function createLoan(
  _userId: string,
  counterpartyId: string,
  kind: 'borrow' | 'lend',
  amount: string,
  dueDate: string,
  purpose: string,
): Promise<string> {
  const { id } = await apiRequest<{ id: string }>('/api/loans', {
    method: 'POST',
    body: { counterpartyId, kind, amount, dueDate, purpose },
  });
  return id;
}

export async function transitionLoan(
  _userId: string,
  loanId: string,
  intent: LoanIntent,
): Promise<void> {
  await apiRequest<{ ok: true }>(`/api/loans/${encodeURIComponent(loanId)}/transition`, {
    method: 'POST',
    body: { intent },
  });
}

export async function removeFriend(_userId: string, friendId: string): Promise<void> {
  await apiRequest<{ ok: true }>(`/api/friends/${encodeURIComponent(friendId)}`, {
    method: 'DELETE',
  });
}

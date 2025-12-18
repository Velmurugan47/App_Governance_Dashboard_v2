import React, { createContext, useContext, useState, ReactNode } from 'react';

export interface Ticket {
  id: string;
  title: string;
  description: string;
  status: 'Open' | 'Closed' | 'In Progress' | 'Pending' | 'Waiting for Evidence';
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
  category: string;
  application: string;
  owner: string;
  assignee: string;
  createdDate: string;
  updatedDate: string;
  dueDate: string;
  jiraTicket: string;
  jiraStatus: 'Open' | 'In Progress' | 'Closed';
  aiCategory?: string;
  aiConfidence?: number;
  aiSuggestion?: string;
  emailSent?: boolean;
  pastDue?: boolean;
}

interface User {
  username: string;
  name: string;
  role: string;
}

interface AppContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  tickets: Ticket[];
  updateTicketStatus: (id: string, status: Ticket['status']) => void;
  updateJiraStatus: (id: string, status: Ticket['jiraStatus']) => void;
  sendEmail: (id: string) => void;
  dateRange: number;
  setDateRange: (days: number) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Mock data generation
const generateMockTickets = (): Ticket[] => {
  const statuses: Ticket['status'][] = ['Open', 'Closed', 'In Progress', 'Pending', 'Waiting for Evidence'];
  const priorities: Ticket['priority'][] = ['Critical', 'High', 'Medium', 'Low'];
  const categories = ['Authentication', 'Database', 'API', 'UI/UX', 'Performance', 'Security', 'Network'];
  const applications = ['Mobile Banking App', 'Online Banking Portal', 'ATM System', 'Core Banking', 'Credit Card System', 'Loan Origination'];
  const owners = ['John Smith', 'Sarah Johnson', 'Mike Chen', 'Emily Davis', 'Robert Wilson'];
  
  const tickets: Ticket[] = [];
  const now = new Date();
  
  for (let i = 1; i <= 150; i++) {
    const createdDaysAgo = Math.floor(Math.random() * 90);
    const createdDate = new Date(now.getTime() - createdDaysAgo * 24 * 60 * 60 * 1000);
    const updatedDate = new Date(createdDate.getTime() + Math.random() * createdDaysAgo * 24 * 60 * 60 * 1000);
    const dueDate = new Date(createdDate.getTime() + (7 + Math.random() * 14) * 24 * 60 * 60 * 1000);
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    const priority = priorities[Math.floor(Math.random() * priorities.length)];
    const category = categories[Math.floor(Math.random() * categories.length)];
    
    tickets.push({
      id: `TICK-${String(i).padStart(4, '0')}`,
      title: `${category} Issue - ${applications[Math.floor(Math.random() * applications.length)]}`,
      description: `This is a ${priority.toLowerCase()} priority issue related to ${category.toLowerCase()} in the application. Requires immediate attention from the technical team.`,
      status,
      priority,
      category,
      application: applications[Math.floor(Math.random() * applications.length)],
      owner: owners[Math.floor(Math.random() * owners.length)],
      assignee: owners[Math.floor(Math.random() * owners.length)],
      createdDate: createdDate.toISOString(),
      updatedDate: updatedDate.toISOString(),
      dueDate: dueDate.toISOString(),
      jiraTicket: `JIRA-${String(10000 + i)}`,
      jiraStatus: status === 'Closed' ? 'Closed' : status === 'In Progress' ? 'In Progress' : 'Open',
      aiCategory: Math.random() > 0.3 ? category : undefined,
      aiConfidence: Math.random() > 0.3 ? 75 + Math.random() * 25 : undefined,
      aiSuggestion: Math.random() > 0.5 ? 'AI recommends escalating to Level 2 support' : undefined,
      emailSent: Math.random() > 0.5,
      pastDue: dueDate < now && status !== 'Closed',
    });
  }
  
  return tickets.sort((a, b) => new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime());
};

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [tickets, setTickets] = useState<Ticket[]>(generateMockTickets());
  const [dateRange, setDateRange] = useState<number>(30);

  const updateTicketStatus = (id: string, status: Ticket['status']) => {
    setTickets(prev => prev.map(ticket => 
      ticket.id === id 
        ? { ...ticket, status, updatedDate: new Date().toISOString() }
        : ticket
    ));
  };

  const updateJiraStatus = (id: string, status: Ticket['jiraStatus']) => {
    setTickets(prev => prev.map(ticket => 
      ticket.id === id 
        ? { 
            ...ticket, 
            jiraStatus: status,
            status: status === 'Closed' ? 'Closed' : ticket.status,
            updatedDate: new Date().toISOString() 
          }
        : ticket
    ));
  };

  const sendEmail = (id: string) => {
    setTickets(prev => prev.map(ticket => 
      ticket.id === id 
        ? { ...ticket, emailSent: true }
        : ticket
    ));
  };

  return (
    <AppContext.Provider value={{
      user,
      setUser,
      tickets,
      updateTicketStatus,
      updateJiraStatus,
      sendEmail,
      dateRange,
      setDateRange,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

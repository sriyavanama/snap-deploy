import React, { createContext, useContext, useState, ReactNode } from 'react';

interface MockUser {
  id: string;
  firstName: string;
  lastName: string;
  imageUrl: string;
  emailAddresses: Array<{ emailAddress: string }>;
}

interface MockAuthContextType {
  isSignedIn: boolean;
  user: MockUser | null;
  signIn: () => void;
  signOut: () => void;
}

const MockAuthContext = createContext<MockAuthContextType | undefined>(undefined);

export const useMockAuth = () => {
  const context = useContext(MockAuthContext);
  if (!context) {
    throw new Error('useMockAuth must be used within MockAuthProvider');
  }
  return context;
};

interface MockAuthProviderProps {
  children: ReactNode;
}

export const MockAuthProvider: React.FC<MockAuthProviderProps> = ({ children }) => {
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [user, setUser] = useState<MockUser | null>(null);

  const signIn = () => {
    const mockUser: MockUser = {
      id: 'demo-user-1',
      firstName: 'Demo',
      lastName: 'User',
      imageUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=32&h=32&fit=crop&crop=face',
      emailAddresses: [{ emailAddress: 'demo@example.com' }]
    };
    setUser(mockUser);
    setIsSignedIn(true);
  };

  const signOut = () => {
    setUser(null);
    setIsSignedIn(false);
  };

  return (
    <MockAuthContext.Provider value={{ isSignedIn, user, signIn, signOut }}>
      {children}
    </MockAuthContext.Provider>
  );
};

// Mock components that mimic Clerk's API
export const MockUserButton: React.FC<{ afterSignOutUrl?: string }> = ({ afterSignOutUrl }) => {
  const { user, signOut } = useMockAuth();
  
  if (!user) return null;

  return (
    <div className="flex items-center space-x-2">
      <img 
        src={user.imageUrl} 
        alt={`${user.firstName} ${user.lastName}`}
        className="w-8 h-8 rounded-full"
      />
      <button
        onClick={signOut}
        className="px-3 py-1 text-sm bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
      >
        Sign Out
      </button>
    </div>
  );
};

export const MockSignInButton: React.FC<{ mode?: string; children: ReactNode }> = ({ children }) => {
  const { signIn } = useMockAuth();
  
  return (
    <div onClick={signIn} style={{ cursor: 'pointer' }}>
      {children}
    </div>
  );
};

export const MockSignUpButton: React.FC<{ mode?: string; children: ReactNode }> = ({ children }) => {
  const { signIn } = useMockAuth();
  
  return (
    <div onClick={signIn} style={{ cursor: 'pointer' }}>
      {children}
    </div>
  );
};

interface MockSignedInProps {
  children: ReactNode;
}

export const MockSignedIn: React.FC<MockSignedInProps> = ({ children }) => {
  const { isSignedIn } = useMockAuth();
  return isSignedIn ? <>{children}</> : null;
};

interface MockSignedOutProps {
  children: ReactNode;
}

export const MockSignedOut: React.FC<MockSignedOutProps> = ({ children }) => {
  const { isSignedIn } = useMockAuth();
  return !isSignedIn ? <>{children}</> : null;
};
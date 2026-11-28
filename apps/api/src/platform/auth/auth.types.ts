export type AuthUser = {
  id: string;
  email: string;
  displayName: string;
};

export type AuthRequest = {
  authUser?: AuthUser;
  tenantId?: string;
  membershipRole?: 'OWNER' | 'ADMIN' | 'MEMBER';
};

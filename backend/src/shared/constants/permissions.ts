
export const permissions = [
  {
    key: "role:create",
    name: "Create Role",
    description: "Allows creating a new role"
  },
  {
    key: "role:read",
    name: "Read Role",
    description: "Allows viewing role details and the list of roles"
  },
  {
    key: "role:update",
    name: "Update Role",
    description: "Allows updating an existing role"
  },
  {
    key: "role:delete",
    name: "Delete Role",
    description: "Allows deleting an existing role"
  },
  {
    key: "user:create",
    name: "Create User",
    description: "Allows creating a new user"
  },
  {
    key: "user:read",
    name: "Read User",
    description: "Allows viewing users"
  },
  {
    key: "user:update",
    name: "Update User",
    description: "Allows updating user details and roles"
  },
  {
    key: "user:delete",
    name: "Delete User",
    description: "Allows deleting users"
  },
] as const;

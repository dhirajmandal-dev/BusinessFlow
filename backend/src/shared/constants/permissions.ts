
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
  }
] as const;

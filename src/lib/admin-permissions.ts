export const ADMIN_PERMISSIONS = [
    { id: "view_dashboard", label: "Dashboard", group: "Main" },

    // Services
    { id: "view_services", label: "Services", group: "Services" },
    { id: "view_clients", label: "Clients", group: "Services" },
    { id: "create_client", label: "Add Client / Key", group: "Services" },
    { id: "create_uid", label: "Create UID/Key", group: "Services" },
    { id: "view_resellers", label: "Resellers", group: "Services" },
    { id: "view_invoices", label: "Invoices", group: "Services" },
    { id: "view_external_api", label: "External API", group: "Services" },

    // Store
    { id: "view_store_products", label: "Store Products", group: "Store" },
    { id: "view_orders", label: "Orders", group: "Store" },
    { id: "view_reviews", label: "Reviews", group: "Store" },
    { id: "view_customers", label: "Customers", group: "Store" },
    { id: "view_redeem_codes", label: "Redeem Codes", group: "Store" },

    // System
    { id: "view_chat", label: "Chat", group: "System" },
    { id: "view_security", label: "Security", group: "System" },
    { id: "view_settings", label: "Settings", group: "System" },
    { id: "view_guest_access", label: "Guest Access", group: "System" },
    { id: "manage_bots", label: "Manage Bots", group: "System" },
    { id: "view_tokens", label: "Logged Tokens", group: "System" },
    { id: "view_giveaways", label: "Giveaways", group: "System" },
    { id: "view_social_restore", label: "Social Media Restore", group: "System" },
    { id: "view_discord_menu", label: "Discord Menu Bot", group: "System" },

    // Admin Management
    { id: "manage_admins", label: "Manage Admins", group: "System" },
];

export const PERMISSION_GROUPS = ["Main", "Services", "Store", "System"];

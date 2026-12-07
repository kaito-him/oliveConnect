package com.oliveconnect.common;

public class AuthContext {

    public static class CurrentUser {
        private final String id;
        private final String email;
        private final Role role;
        private final String nomComplet;

        public CurrentUser(String id, String email, Role role, String nomComplet) {
            this.id = id;
            this.email = email;
            this.role = role;
            this.nomComplet = nomComplet;
        }

        public String getId() { return id; }
        public String getEmail() { return email; }
        public Role getRole() { return role; }
        public String getNomComplet() { return nomComplet; }
    }

    private static final ThreadLocal<CurrentUser> holder = new ThreadLocal<>();

    public static CurrentUser current() {
        return holder.get();
    }

    public static void set(CurrentUser user) {
        holder.set(user);
    }

    public static void clear() {
        holder.remove();
    }
}

package in.earnreferindia.panels;

import java.util.EnumSet;
import java.util.Set;

/** Central role checks shared by Owner, Worker, and Customer panel services. */
public final class PanelAccessPolicy {
    public enum Role { OWNER, ADMIN, STAFF, WORKER, CUSTOMER }
    public enum Action {
        VIEW_DASHBOARD, VIEW_OWN_PROFILE, VIEW_OWN_REFERRALS, REQUEST_SUPPORT,
        VIEW_ASSIGNED_TASKS, UPDATE_OWN_TASK, VIEW_CHANNELS, APPROVE_POST,
        MANAGE_CHANNELS, VIEW_AUDIT_LOG, DELETE_CUSTOMER, DELETE_WORKER,
        CHANGE_COMMISSION, MANAGE_CREDENTIALS
    }

    public boolean isAllowed(Role role, Action action) {
        if (role == null || action == null) return false;
        switch (action) {
            case VIEW_OWN_PROFILE:
            case VIEW_DASHBOARD:
                return true;
            case VIEW_OWN_REFERRALS:
            case REQUEST_SUPPORT:
                return role == Role.CUSTOMER || role == Role.OWNER || role == Role.ADMIN || role == Role.STAFF;
            case VIEW_ASSIGNED_TASKS:
            case UPDATE_OWN_TASK:
                return role == Role.WORKER || role == Role.OWNER || role == Role.ADMIN || role == Role.STAFF;
            case VIEW_CHANNELS:
                return EnumSet.of(Role.OWNER, Role.ADMIN, Role.STAFF).contains(role);
            case APPROVE_POST:
            case MANAGE_CHANNELS:
            case VIEW_AUDIT_LOG:
                return role == Role.OWNER || role == Role.ADMIN;
            case DELETE_CUSTOMER:
            case DELETE_WORKER:
            case CHANGE_COMMISSION:
            case MANAGE_CREDENTIALS:
                return role == Role.OWNER;
            default:
                return false;
        }
    }

    public void require(Role role, Action action) {
        if (!isAllowed(role, action)) {
            throw new SecurityException("Role is not authorized for action: " + action);
        }
    }
}

package in.earnreferindia.panels;

/** Worker task access is scoped to the authenticated worker identity. */
public final class WorkerPanelService {
    public interface TaskRepository {
        String listAssignedTasks(String workerId);
        boolean updateTaskForWorker(String taskId, String workerId, String newStatus);
    }
    private final PanelAccessPolicy access;
    private final TaskRepository tasks;

    public WorkerPanelService(PanelAccessPolicy access, TaskRepository tasks) {
        this.access = access; this.tasks = tasks;
    }

    public String listTasks(PanelAccessPolicy.Role role, String workerId) {
        access.require(role, PanelAccessPolicy.Action.VIEW_ASSIGNED_TASKS);
        require(workerId, "workerId");
        return tasks.listAssignedTasks(workerId);
    }

    public boolean updateTask(PanelAccessPolicy.Role role, String workerId, String taskId, String status) {
        access.require(role, PanelAccessPolicy.Action.UPDATE_OWN_TASK);
        require(workerId, "workerId"); require(taskId, "taskId"); require(status, "status");
        return tasks.updateTaskForWorker(taskId, workerId, status);
    }

    private static void require(String value, String field) {
        if (value == null || value.trim().isEmpty()) throw new IllegalArgumentException(field + " is required");
    }
}

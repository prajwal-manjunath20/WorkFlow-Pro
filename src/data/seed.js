const now = new Date();
const day = 86400000;

const toIso = (offset, hours = 10) => {
  const date = new Date(now.getTime() + offset * day);
  date.setHours(hours, 0, 0, 0);
  return date.toISOString();
};

export const seedState = {
  users: [
    {
      id: "u1",
      name: "Aarav Menon",
      email: "admin@workflowpro.com",
      password: "admin123",
      role: "Admin",
      active: true,
      title: "Delivery Director",
      avatar: "",
      assignedProjectIds: ["p1", "p2", "p3"],
      notificationPrefs: {
        assignments: true,
        overdue: true,
        comments: true
      }
    },
    {
      id: "u2",
      name: "Nisha Rao",
      email: "nisha@workflowpro.com",
      password: "employee123",
      role: "Employee",
      active: true,
      title: "Frontend Engineer",
      avatar: "",
      assignedProjectIds: ["p1", "p3"],
      notificationPrefs: {
        assignments: true,
        overdue: true,
        comments: false
      }
    },
    {
      id: "u3",
      name: "Rohit Singh",
      email: "rohit@workflowpro.com",
      password: "employee123",
      role: "Employee",
      active: true,
      title: "QA Lead",
      avatar: "",
      assignedProjectIds: ["p1", "p2"],
      notificationPrefs: {
        assignments: true,
        overdue: true,
        comments: true
      }
    },
    {
      id: "u4",
      name: "Priya Shah",
      email: "priya@workflowpro.com",
      password: "employee123",
      role: "Employee",
      active: true,
      title: "Product Analyst",
      avatar: "",
      assignedProjectIds: ["p2", "p3"],
      notificationPrefs: {
        assignments: true,
        overdue: false,
        comments: true
      }
    }
  ],
  projects: [
    {
      id: "p1",
      name: "Apollo CRM Revamp",
      description: "Upgrade the internal CRM experience with a modular React dashboard and richer client lifecycle reporting.",
      deadline: toIso(12),
      status: "Active",
      memberIds: ["u1", "u2", "u3"],
      createdAt: toIso(-14),
      updatedAt: toIso(-1)
    },
    {
      id: "p2",
      name: "Pulse Analytics Rollout",
      description: "Launch leadership analytics for project health, utilization, and delivery forecasting across business units.",
      deadline: toIso(4),
      status: "On Hold",
      memberIds: ["u1", "u3", "u4"],
      createdAt: toIso(-20),
      updatedAt: toIso(-3)
    },
    {
      id: "p3",
      name: "Helios Mobile Beta",
      description: "Prepare the beta release plan, task governance, and executive reporting for the employee mobile companion app.",
      deadline: toIso(21),
      status: "Active",
      memberIds: ["u1", "u2", "u4"],
      createdAt: toIso(-8),
      updatedAt: toIso(-1)
    }
  ],
  tasks: [
    {
      id: "t1",
      title: "Design role-based sidebar navigation",
      description: "Create an enterprise navigation experience covering admin dashboards, employee task views, and responsive collapse states.",
      assigneeId: "u2",
      projectId: "p1",
      priority: "High",
      dueDate: toIso(1),
      status: "In Progress",
      createdAt: toIso(-6),
      updatedAt: toIso(-1),
      comments: [
        {
          id: "c1",
          userId: "u1",
          userName: "Aarav Menon",
          message: "Please keep mobile ergonomics strong for managers traveling to client sites.",
          createdAt: toIso(-2)
        }
      ],
      activity: [
        {
          id: "a1",
          message: "Moved to In Progress",
          createdAt: toIso(-1)
        }
      ]
    },
    {
      id: "t2",
      title: "QA regression plan for CRM revamp",
      description: "Map core user journeys and coverage expectations before release readiness sign-off.",
      assigneeId: "u3",
      projectId: "p1",
      priority: "Critical",
      dueDate: toIso(-1),
      status: "Review",
      createdAt: toIso(-5),
      updatedAt: toIso(0),
      comments: [],
      activity: [
        {
          id: "a2",
          message: "Moved to Review",
          createdAt: toIso(0)
        }
      ]
    },
    {
      id: "t3",
      title: "Leadership metrics definition workshop",
      description: "Align KPI definitions for utilization, project health, and delivery confidence signals.",
      assigneeId: "u4",
      projectId: "p2",
      priority: "Medium",
      dueDate: toIso(6),
      status: "To Do",
      createdAt: toIso(-4),
      updatedAt: toIso(-2),
      comments: [],
      activity: []
    },
    {
      id: "t4",
      title: "Refactor dashboard chart components",
      description: "Extract reusable chart wrappers and build loading / empty states around all dashboard visualizations.",
      assigneeId: "u2",
      projectId: "p3",
      priority: "Medium",
      dueDate: toIso(2),
      status: "Done",
      createdAt: toIso(-7),
      updatedAt: toIso(-1),
      comments: [],
      activity: [
        {
          id: "a4",
          message: "Marked as Done",
          createdAt: toIso(-1)
        }
      ]
    },
    {
      id: "t5",
      title: "Build print-friendly reporting layout",
      description: "Ensure exported reports are legible during leadership reviews and print cleanly from the browser.",
      assigneeId: "u4",
      projectId: "p3",
      priority: "Low",
      dueDate: toIso(8),
      status: "To Do",
      createdAt: toIso(-3),
      updatedAt: toIso(-3),
      comments: [],
      activity: []
    },
    {
      id: "t6",
      title: "Authentication token refresh simulation",
      description: "Model session persistence and route guarding behavior for enterprise login flows.",
      assigneeId: "u1",
      projectId: "p1",
      priority: "High",
      dueDate: toIso(3),
      status: "Done",
      createdAt: toIso(-9),
      updatedAt: toIso(-2),
      comments: [],
      activity: []
    }
  ],
  notifications: [
    {
      id: "n1",
      userId: "u2",
      type: "assignment",
      message: "You were assigned to Design role-based sidebar navigation.",
      read: false,
      createdAt: toIso(-1)
    },
    {
      id: "n2",
      userId: "u3",
      type: "overdue",
      message: "QA regression plan for CRM revamp is overdue.",
      read: false,
      createdAt: toIso(0)
    },
    {
      id: "n3",
      userId: "u4",
      type: "comment",
      message: "Aarav Menon commented on Leadership metrics definition workshop.",
      read: true,
      createdAt: toIso(-2)
    },
    {
      id: "n4",
      userId: "u1",
      type: "assignment",
      message: "Authentication token refresh simulation is now marked Done.",
      read: true,
      createdAt: toIso(-2)
    }
  ]
};

import { CourseModel } from "../models/courseModel.js";
import { SessionModel } from "../models/sessionModel.js";
import { BookingModel } from "../models/bookingModel.js";
import { UserModel } from "../models/userModel.js";

export function organiserDashboard(req, res) {
  res.render("organiser_dashboard", {
    title: "Organiser Dashboard",
    year: new Date().getFullYear(),
  });
}

export function newCoursePage(req, res) {
  res.render("organiser_new_course", {
    title: "Add Course",
    year: new Date().getFullYear(),
  });
}

export async function createCourse(req, res, next) {
  try {
    const {
      title,
      level,
      type,
      description,
      startDate,
      endDate,
      allowDropIn,
    } = req.body;

    await CourseModel.create({
      title,
      level,
      type,
      description,
      startDate,
      endDate,
      allowDropIn: allowDropIn === "on",
      instructorId: req.user._id,
      sessionIds: [],
    });

    res.redirect("/courses");
  } catch (err) {
    next(err);
  }
}

export async function manageCoursesPage(req, res, next) {
  try {
    const courses = await CourseModel.list();

    const cards = await Promise.all(
      courses.map(async (c) => {
        const sessions = await SessionModel.listByCourse(c._id);
        return {
          id: c._id,
          title: c.title,
          level: c.level,
          type: c.type,
          allowDropIn: c.allowDropIn,
          description: c.description,
          startDate: c.startDate,
          endDate: c.endDate,
          sessionsCount: sessions.length,
        };
      })
    );

    res.render("organiser_courses", {
      title: "Manage Courses",
      year: new Date().getFullYear(),
      courses: cards,
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteCourse(req, res, next) {
  try {
    const courseId = req.params.id;

    const course = await CourseModel.findById(courseId);
    if (!course) {
      return res.status(404).render("error", {
        title: "Not found",
        message: "Course not found",
        year: new Date().getFullYear(),
      });
    }

    const sessions = await SessionModel.listByCourse(courseId);

    for (const session of sessions) {
      const bookings = await BookingModel.findBySessionId(session._id);

      if (bookings.length > 0) {
        return res.status(400).render("error", {
          title: "Cannot delete course",
          message: "This course has sessions with bookings and cannot be deleted.",
          year: new Date().getFullYear(),
        });
      }
    }

    for (const session of sessions) {
      await SessionModel.deleteById(session._id);
    }

    await CourseModel.deleteById(courseId);

    res.redirect("/organiser/courses");
  } catch (err) {
    next(err);
  }
}

export async function newSessionPage(req, res, next) {
  try {
    const courseId = req.params.id;
    const course = await CourseModel.findById(courseId);

    if (!course) {
      return res.status(404).render("error", {
        title: "Not found",
        message: "Course not found",
        year: new Date().getFullYear(),
      });
    }

    res.render("organiser_new_session", {
      title: "Add Session",
      year: new Date().getFullYear(),
      course,
    });
  } catch (err) {
    next(err);
  }
}

export async function createSession(req, res, next) {
  try {
    const courseId = req.params.id;
    const { startDate, startTime, endDate, endTime, capacity } = req.body;

    const startDateTime = new Date(`${startDate}T${startTime}`).toISOString();
    const endDateTime = new Date(`${endDate}T${endTime}`).toISOString();

    const session = await SessionModel.create({
      courseId,
      startDateTime,
      endDateTime,
      capacity: Number(capacity),
      bookedCount: 0,
    });

    const course = await CourseModel.findById(courseId);
    const existingSessionIds = course.sessionIds || [];

    await CourseModel.update(courseId, {
      sessionIds: [...existingSessionIds, session._id],
    });

    res.redirect("/organiser/courses");
  } catch (err) {
    next(err);
  }
}

export async function manageSessionsPage(req, res, next) {
  try {
    const courseId = req.params.id;
    const course = await CourseModel.findById(courseId);

    if (!course) {
      return res.status(404).render("error", {
        title: "Not found",
        message: "Course not found",
        year: new Date().getFullYear(),
      });
    }

    const sessions = await SessionModel.listByCourse(courseId);

    const rows = sessions.map((s) => ({
      id: s._id,
      start: new Date(s.startDateTime).toLocaleString("en-GB", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
      end: new Date(s.endDateTime).toLocaleString("en-GB", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
      capacity: s.capacity,
      booked: s.bookedCount ?? 0,
      remaining: Math.max(0, (s.capacity ?? 0) - (s.bookedCount ?? 0)),
    }));

    res.render("organiser_sessions", {
      title: "Manage Sessions",
      year: new Date().getFullYear(),
      course,
      sessions: rows,
    });
  } catch (err) {
    next(err);
  }
}

export async function editSessionPage(req, res, next) {
  try {
    const sessionId = req.params.sessionId;
    const session = await SessionModel.findById(sessionId);

    if (!session) {
      return res.status(404).render("error", {
        title: "Not found",
        message: "Session not found",
        year: new Date().getFullYear(),
      });
    }

    const course = await CourseModel.findById(session.courseId);

    const start = new Date(session.startDateTime);
    const end = new Date(session.endDateTime);

    const formatDate = (d) => d.toISOString().slice(0, 10);
    const formatTime = (d) => d.toTimeString().slice(0, 5);

    res.render("organiser_edit_session", {
      title: "Edit Session",
      year: new Date().getFullYear(),
      course,
      session: {
        id: session._id,
        courseId: session.courseId,
        startDate: formatDate(start),
        startTime: formatTime(start),
        endDate: formatDate(end),
        endTime: formatTime(end),
        capacity: session.capacity,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function updateSession(req, res, next) {
  try {
    const sessionId = req.params.sessionId;
    const { startDate, startTime, endDate, endTime, capacity } = req.body;

    const session = await SessionModel.findById(sessionId);
    if (!session) {
      return res.status(404).render("error", {
        title: "Not found",
        message: "Session not found",
        year: new Date().getFullYear(),
      });
    }

    const startDateTime = new Date(`${startDate}T${startTime}`).toISOString();
    const endDateTime = new Date(`${endDate}T${endTime}`).toISOString();

    await SessionModel.updateById(sessionId, {
      startDateTime,
      endDateTime,
      capacity: Number(capacity),
    });

    res.redirect(`/organiser/courses/${session.courseId}/sessions`);
  } catch (err) {
    next(err);
  }
}

export async function deleteSession(req, res, next) {
  try {
    const sessionId = req.params.sessionId;
    const session = await SessionModel.findById(sessionId);

    if (!session) {
      return res.status(404).render("error", {
        title: "Not found",
        message: "Session not found",
        year: new Date().getFullYear(),
      });
    }

    const bookings = await BookingModel.findBySessionId(sessionId);

if (bookings.length > 0) {
  return res.status(400).render("error", {
    title: "Cannot delete session",
    message: "This session has bookings and cannot be deleted.",
    year: new Date().getFullYear(),
  });
}

    await SessionModel.deleteById(sessionId);

    const course = await CourseModel.findById(session.courseId);
    const updatedSessionIds = (course.sessionIds || []).filter(
      (id) => id !== sessionId
    );

    await CourseModel.update(session.courseId, {
      sessionIds: updatedSessionIds,
    });

    res.redirect(`/organiser/courses/${session.courseId}/sessions`);
  } catch (err) {
    next(err);
  }
}

export async function participantsPage(req, res, next) {
  try {
    const sessionId = req.params.sessionId;
    const session = await SessionModel.findById(sessionId);

    if (!session) {
      return res.status(404).render("error", {
        title: "Not found",
        message: "Session not found",
        year: new Date().getFullYear(),
      });
    }

    const course = await CourseModel.findById(session.courseId);
    const bookings = await BookingModel.findBySessionId(sessionId);

    const participants = await Promise.all(
      bookings.map(async (booking) => {
        const user = await UserModel.findById(booking.userId);
        return {
          name: user?.name || "Unknown user",
          email: user?.email || "No email",
          status: booking.status,
        };
      })
    );

    const start = new Date(session.startDateTime).toLocaleString("en-GB", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

    const end = new Date(session.endDateTime).toLocaleString("en-GB", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

    res.render("organiser_participants", {
      title: "Participants",
      year: new Date().getFullYear(),
      course,
      session: {
        id: session._id,
        start,
        end,
        capacity: session.capacity,
        booked: session.bookedCount ?? 0,
      },
      participants,
    });
  } catch (err) {
    next(err);
  }
}

export async function manageUsersPage(req, res, next) {
  try {
    const users = await UserModel.list();

    const rows = users.map((user) => ({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isOrganiser: user.role === "organiser",
      isStudent: user.role === "student",
      isCurrentUser: req.user && req.user._id === user._id,
    }));

    res.render("organiser_users", {
      title: "User Management",
      year: new Date().getFullYear(),
      users: rows,
    });
  } catch (err) {
    next(err);
  }
}

export async function promoteUser(req, res, next) {
  try {
    const userId = req.params.id;
    const user = await UserModel.findById(userId);

    if (!user) {
      return res.status(404).render("error", {
        title: "Not found",
        message: "User not found",
        year: new Date().getFullYear(),
      });
    }

    await UserModel.updateById(userId, { role: "organiser" });
    res.redirect("/organiser/users");
  } catch (err) {
    next(err);
  }
}

export async function demoteUser(req, res, next) {
  try {
    const userId = req.params.id;
    const user = await UserModel.findById(userId);

    if (!user) {
      return res.status(404).render("error", {
        title: "Not found",
        message: "User not found",
        year: new Date().getFullYear(),
      });
    }

    if (req.user && req.user._id === userId) {
      return res.status(400).render("error", {
        title: "Invalid action",
        message: "You cannot demote your own organiser account.",
        year: new Date().getFullYear(),
      });
    }

    await UserModel.updateById(userId, { role: "student" });
    res.redirect("/organiser/users");
  } catch (err) {
    next(err);
  }
}

export async function deleteUser(req, res, next) {
  try {
    const userId = req.params.id;
    const user = await UserModel.findById(userId);

    if (!user) {
      return res.status(404).render("error", {
        title: "Not found",
        message: "User not found",
        year: new Date().getFullYear(),
      });
    }

    if (req.user && req.user._id === userId) {
      return res.status(400).render("error", {
        title: "Invalid action",
        message: "You cannot delete your own account.",
        year: new Date().getFullYear(),
      });
    }

    const bookings = await BookingModel.findByUserId(userId);

    if (bookings.length > 0) {
      return res.status(400).render("error", {
        title: "Cannot delete user",
        message: "This user has bookings and cannot be deleted.",
        year: new Date().getFullYear(),
      });
    }

    await UserModel.deleteById(userId);
    res.redirect("/organiser/users");
  } catch (err) {
    next(err);
  }
}

export async function sessionCoursesPage(req, res, next) {
  try {
    const courses = await CourseModel.list();

    const rows = await Promise.all(
      courses.map(async (course) => {
        const sessions = await SessionModel.listByCourse(course._id);
        return {
          id: course._id,
          title: course.title,
          level: course.level,
          type: course.type,
          sessionsCount: sessions.length,
        };
      })
    );

    res.render("organiser_session_courses", {
      title: "Session Management",
      year: new Date().getFullYear(),
      courses: rows,
    });
  } catch (err) {
    next(err);
  }
}

export async function participantCoursesPage(req, res, next) {
  try {
    const courses = await CourseModel.list();

    const rows = await Promise.all(
      courses.map(async (course) => {
        const sessions = await SessionModel.listByCourse(course._id);
        return {
          id: course._id,
          title: course.title,
          level: course.level,
          type: course.type,
          sessionsCount: sessions.length,
        };
      })
    );

    res.render("organiser_participant_courses", {
      title: "Participant Lists",
      year: new Date().getFullYear(),
      courses: rows,
    });
  } catch (err) {
    next(err);
  }
}
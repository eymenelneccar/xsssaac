import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import ReminderForm from "@/components/reminder-form";
import { Plus, Clock, CheckCircle, Bell, RotateCcw, Edit, Trash2 } from "lucide-react";
import { format, isToday, isTomorrow, isPast } from "date-fns";
import type { Reminder } from "@shared/schema";

export default function RemindersPage() {
  const [showForm, setShowForm] = useState(false);
  const [editingReminder, setEditingReminder] = useState<Reminder | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: reminders = [], isLoading } = useQuery<Reminder[]>({
    queryKey: ["/api/reminders"]
  });

  const updateReminderMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: any }) => {
      const response = await apiRequest("PATCH", `/api/reminders/${id}`, updates);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reminders"] });
      toast({
        title: "Success",
        description: "Reminder updated successfully!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update reminder",
        variant: "destructive",
      });
    },
  });

  const deleteReminderMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest("DELETE", `/api/reminders/${id}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reminders"] });
      toast({
        title: "Success",
        description: "Reminder deleted successfully!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete reminder",
        variant: "destructive",
      });
    },
  });

  const handleMarkDone = (id: string) => {
    updateReminderMutation.mutate({
      id,
      updates: { isCompleted: true }
    });
  };

  const handleSnooze = (id: string) => {
    const newDate = new Date();
    newDate.setHours(newDate.getHours() + 1);
    updateReminderMutation.mutate({
      id,
      updates: { dueDate: newDate.toISOString() }
    });
  };

  const handleEdit = (reminder: Reminder) => {
    setEditingReminder(reminder);
    setShowForm(true);
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingReminder(null);
  };

  const handleFormSuccess = () => {
    handleFormClose();
    queryClient.invalidateQueries({ queryKey: ["/api/reminders"] });
  };

  const getTimeLabel = (dueDate: string) => {
    const date = new Date(dueDate);
    if (isToday(date)) {
      return `Today at ${format(date, 'HH:mm')}`;
    } else if (isTomorrow(date)) {
      return `Tomorrow at ${format(date, 'HH:mm')}`;
    } else {
      return format(date, 'MMM d, yyyy HH:mm');
    }
  };

  const getPriorityStyle = (priority: string, isOverdue: boolean) => {
    if (isOverdue) return "reminder-urgent";
    switch (priority) {
      case "high":
        return "reminder-urgent";
      case "medium":
        return "reminder-medium";
      case "low":
        return "reminder-low";
      default:
        return "reminder-medium";
    }
  };

  const activeReminders = reminders.filter((reminder: any) => !reminder.isCompleted);
  const completedReminders = reminders.filter((reminder: any) => reminder.isCompleted);
  const overdueReminders = activeReminders.filter((reminder: any) => isPast(new Date(reminder.dueDate)));

  return (
    <div className="space-y-6" data-testid="reminders-page">
      <Card>
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-semibold text-gray-900">Study Reminders</h3>
              {overdueReminders.length > 0 && (
                <p className="text-sm text-red-600 mt-1">
                  {overdueReminders.length} overdue reminder{overdueReminders.length > 1 ? 's' : ''}
                </p>
              )}
            </div>
            <Button 
              onClick={() => setShowForm(true)}
              className="btn-primary"
              data-testid="add-reminder-button"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Reminder
            </Button>
          </div>
        </div>

        <CardContent className="p-6">
          {/* Active Reminders */}
          <div className="space-y-4">
            <h4 className="text-lg font-medium text-gray-900">Active Reminders</h4>
            
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse">
                    <div className="border-l-4 border-gray-200 bg-gray-100 p-4 rounded-r-lg">
                      <div className="h-4 bg-gray-300 rounded w-3/4 mb-2"></div>
                      <div className="h-3 bg-gray-300 rounded w-1/2"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : activeReminders.length > 0 ? (
              <div className="space-y-4">
                {activeReminders.map((reminder: any) => {
                  const isOverdue = isPast(new Date(reminder.dueDate));
                  return (
                    <div 
                      key={reminder.id} 
                      className={`${getPriorityStyle(reminder.priority, isOverdue)} p-4 rounded-r-lg`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <h4 className="font-medium text-gray-900" data-testid={`reminder-title-${reminder.id}`}>
                              {reminder.title}
                            </h4>
                            <Badge variant={isOverdue ? "destructive" : "secondary"}>
                              {reminder.priority}
                            </Badge>
                            {isOverdue && (
                              <Badge variant="destructive">Overdue</Badge>
                            )}
                          </div>
                          
                          {reminder.description && (
                            <p className="text-sm text-gray-700 mb-2">{reminder.description}</p>
                          )}
                          
                          <p className="text-xs text-gray-600 flex items-center">
                            <Clock className="w-4 h-4 mr-1" />
                            {getTimeLabel(reminder.dueDate)}
                          </p>
                        </div>
                        
                        <div className="flex items-center space-x-2 ml-4">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEdit(reminder)}
                            data-testid={`edit-reminder-${reminder.id}`}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleSnooze(reminder.id)}
                            disabled={updateReminderMutation.isPending}
                            data-testid={`snooze-reminder-${reminder.id}`}
                          >
                            <Clock className="w-4 h-4" />
                          </Button>
                          
                          <Button
                            size="sm"
                            onClick={() => handleMarkDone(reminder.id)}
                            disabled={updateReminderMutation.isPending}
                            className="bg-green-600 hover:bg-green-700 text-white"
                            data-testid={`complete-reminder-${reminder.id}`}
                          >
                            <CheckCircle className="w-4 h-4" />
                          </Button>
                          
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => deleteReminderMutation.mutate(reminder.id)}
                            disabled={deleteReminderMutation.isPending}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            data-testid={`delete-reminder-${reminder.id}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8">
                <Bell className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No active reminders</h3>
                <p className="text-gray-500 mb-6">Create your first reminder to stay on track with your studies</p>
                <Button 
                  onClick={() => setShowForm(true)}
                  className="btn-primary"
                  data-testid="create-first-reminder"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Create Reminder
                </Button>
              </div>
            )}
          </div>

          {/* Completed Reminders */}
          {completedReminders.length > 0 && (
            <div className="mt-8 pt-8 border-t border-gray-200">
              <h4 className="text-lg font-medium text-gray-900 mb-4">Completed Reminders</h4>
              <div className="space-y-3">
                {completedReminders.slice(0, 5).map((reminder: any) => (
                  <div key={reminder.id} className="flex items-center justify-between p-4 bg-green-50 rounded-lg border border-green-200">
                    <div className="flex items-center space-x-3">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      <div>
                        <h5 className="font-medium text-green-900">{reminder.title}</h5>
                        <p className="text-sm text-green-700">
                          Completed on {format(new Date(reminder.dueDate), 'MMM d, yyyy')}
                        </p>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        const newReminder = {
                          ...reminder,
                          id: undefined,
                          isCompleted: false,
                          dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
                        };
                        setEditingReminder(newReminder);
                        setShowForm(true);
                      }}
                      className="text-green-600 hover:text-green-800"
                      data-testid={`repeat-reminder-${reminder.id}`}
                    >
                      <RotateCcw className="w-4 h-4 mr-1" />
                      Repeat
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Reminder Form Modal */}
      {showForm && (
        <ReminderForm
          reminder={editingReminder}
          onClose={handleFormClose}
          onSuccess={handleFormSuccess}
        />
      )}
    </div>
  );
}

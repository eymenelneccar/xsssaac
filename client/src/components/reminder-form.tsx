import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Calendar, Clock } from "lucide-react";
import type { File, Reminder } from "@shared/schema";

const reminderSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  dueDate: z.string().min(1, "Due date is required"),
  priority: z.enum(["low", "medium", "high"]).default("medium"),
  fileId: z.string().optional(),
});

type ReminderFormData = z.infer<typeof reminderSchema>;

interface ReminderFormProps {
  reminder?: Reminder | null;
  onClose: () => void;
  onSuccess: () => void;
}

export default function ReminderForm({ reminder, onClose, onSuccess }: ReminderFormProps) {
  const { toast } = useToast();
  const isEditing = !!reminder?.id;

  const { data: files = [] } = useQuery<File[]>({
    queryKey: ["/api/files"]
  });

  const form = useForm<ReminderFormData>({
    resolver: zodResolver(reminderSchema),
    defaultValues: {
      title: reminder?.title || "",
      description: reminder?.description || "",
      dueDate: reminder?.dueDate ? new Date(reminder.dueDate).toISOString().slice(0, 16) : "",
      priority: (reminder?.priority as "low" | "medium" | "high") || "medium",
      fileId: reminder?.fileId || "",
    },
  });

  const createReminderMutation = useMutation({
    mutationFn: async (data: ReminderFormData) => {
      const response = await apiRequest("POST", "/api/reminders", {
        ...data,
        dueDate: new Date(data.dueDate).toISOString(),
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Reminder created successfully!",
      });
      onSuccess();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create reminder",
        variant: "destructive",
      });
    },
  });

  const updateReminderMutation = useMutation({
    mutationFn: async (data: ReminderFormData) => {
      const response = await apiRequest("PATCH", `/api/reminders/${reminder?.id}`, {
        ...data,
        dueDate: new Date(data.dueDate).toISOString(),
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Reminder updated successfully!",
      });
      onSuccess();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update reminder",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: ReminderFormData) => {
    if (isEditing) {
      updateReminderMutation.mutate(data);
    } else {
      createReminderMutation.mutate(data);
    }
  };

  const isLoading = createReminderMutation.isPending || updateReminderMutation.isPending;

  // Set quick date options
  const setQuickDate = (hours: number) => {
    const date = new Date();
    date.setHours(date.getHours() + hours);
    form.setValue("dueDate", date.toISOString().slice(0, 16));
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-md" data-testid="reminder-form">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Reminder" : "Create New Reminder"}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter reminder title..."
                      {...field}
                      data-testid="reminder-title-input"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description (Optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Enter reminder description..."
                      {...field}
                      data-testid="reminder-description-input"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="fileId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Related File (Optional)</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="reminder-file-select">
                        <SelectValue placeholder="Select a file" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="">No file</SelectItem>
                      {files.map((file: any) => (
                        <SelectItem key={file.id} value={file.id}>
                          {file.originalName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="dueDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Due Date & Time</FormLabel>
                  <FormControl>
                    <Input
                      type="datetime-local"
                      {...field}
                      data-testid="reminder-due-date-input"
                    />
                  </FormControl>
                  <FormMessage />
                  <div className="flex gap-2 mt-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setQuickDate(1)}
                      data-testid="quick-date-1h"
                    >
                      +1h
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setQuickDate(24)}
                      data-testid="quick-date-1d"
                    >
                      +1d
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setQuickDate(168)}
                      data-testid="quick-date-1w"
                    >
                      +1w
                    </Button>
                  </div>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="priority"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Priority</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="reminder-priority-select">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="low">Low Priority</SelectItem>
                      <SelectItem value="medium">Medium Priority</SelectItem>
                      <SelectItem value="high">High Priority</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end space-x-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={isLoading}
                data-testid="reminder-cancel-button"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isLoading}
                className="btn-primary"
                data-testid="reminder-submit-button"
              >
                {isLoading ? (
                  <div className="spinner mr-2" />
                ) : null}
                {isEditing ? "Update" : "Create"} Reminder
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

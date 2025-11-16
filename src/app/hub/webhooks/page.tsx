/** @format */

"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { WebhookEventType } from "@/lib/types/webhook";
import {
  ChevronDown,
  ChevronUp,
  Copy,
  Plus,
  Send,
  Trash2,
  Power,
  PowerOff,
} from "lucide-react";
import { format } from "date-fns";

type Webhook = {
  id: number;
  subscriberUrl: string;
  eventType: string;
  active: boolean;
  secret: string | null;
  eventTypeId: number | null;
  createdAt: string;
};

type EventType = {
  id: number;
  title: string;
  slug: string;
};

type DeliveryAttempt = {
  id: string;
  attempt: number;
  status: string;
  responseCode?: number;
  errorMessage?: string;
  deliveredAt?: string;
  createdAt: string;
};

export default function WebhooksPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { toast } = useToast();

  const [loading, setLoading] = useState(true);
  const [webhooks, setWebhooks] = useState<Webhook[]>([]);
  const [eventTypes, setEventTypes] = useState<EventType[]>([]);

  // Create webhook dialog
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newWebhook, setNewWebhook] = useState({
    subscriberUrl: "",
    eventType: WebhookEventType.BOOKING_CREATED,
    eventTypeId: null as number | null,
    active: true,
  });

  // Delete dialog
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedWebhook, setSelectedWebhook] = useState<Webhook | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Delivery logs
  const [expandedWebhookId, setExpandedWebhookId] = useState<number | null>(null);
  const [deliveries, setDeliveries] = useState<Record<number, DeliveryAttempt[]>>({});
  const [loadingDeliveries, setLoadingDeliveries] = useState<Record<number, boolean>>({});

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    } else if (status === "authenticated") {
      fetchWebhooks();
      fetchEventTypes();
    }
  }, [status, router]);

  const fetchWebhooks = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/webhook-triggers");

      if (response.ok) {
        const data = await response.json();
        setWebhooks(data.webhooks || []);
      } else {
        toast({
          title: "Error",
          description: "Failed to load webhooks",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error fetching webhooks:", error);
      toast({
        title: "Error",
        description: "Failed to load webhooks",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchEventTypes = async () => {
    try {
      const response = await fetch("/api/event-types");
      if (response.ok) {
        const data = await response.json();
        setEventTypes(data.eventTypes || []);
      }
    } catch (error) {
      console.error("Error fetching event types:", error);
    }
  };

  const fetchDeliveries = async (webhookId: number) => {
    try {
      setLoadingDeliveries((prev) => ({ ...prev, [webhookId]: true }));
      const response = await fetch(`/api/webhook-triggers/${webhookId}/deliveries`);

      if (response.ok) {
        const data = await response.json();
        setDeliveries((prev) => ({ ...prev, [webhookId]: data.deliveries || [] }));
      }
    } catch (error) {
      console.error("Error fetching deliveries:", error);
    } finally {
      setLoadingDeliveries((prev) => ({ ...prev, [webhookId]: false }));
    }
  };

  const handleCreateWebhook = async () => {
    try {
      setCreating(true);

      const response = await fetch("/api/webhook-triggers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newWebhook),
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: "Webhook created successfully",
        });
        setCreateDialogOpen(false);
        setNewWebhook({
          subscriberUrl: "",
          eventType: WebhookEventType.BOOKING_CREATED,
          eventTypeId: null,
          active: true,
        });
        fetchWebhooks();
      } else {
        const data = await response.json();
        toast({
          title: "Error",
          description: data.errors?.subscriberUrl || data.errors?.message || "Failed to create webhook",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error creating webhook:", error);
      toast({
        title: "Error",
        description: "Failed to create webhook",
        variant: "destructive",
      });
    } finally {
      setCreating(false);
    }
  };

  const handleToggleActive = async (webhook: Webhook) => {
    try {
      const response = await fetch(`/api/webhook-triggers/${webhook.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !webhook.active }),
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: `Webhook ${!webhook.active ? "activated" : "deactivated"}`,
        });
        fetchWebhooks();
      } else {
        toast({
          title: "Error",
          description: "Failed to update webhook",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error updating webhook:", error);
      toast({
        title: "Error",
        description: "Failed to update webhook",
        variant: "destructive",
      });
    }
  };

  const handleDeleteWebhook = async () => {
    if (!selectedWebhook) return;

    try {
      setDeleting(true);
      const response = await fetch(`/api/webhook-triggers/${selectedWebhook.id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: "Webhook deleted successfully",
        });
        setDeleteDialogOpen(false);
        setSelectedWebhook(null);
        fetchWebhooks();
      } else {
        toast({
          title: "Error",
          description: "Failed to delete webhook",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error deleting webhook:", error);
      toast({
        title: "Error",
        description: "Failed to delete webhook",
        variant: "destructive",
      });
    } finally {
      setDeleting(false);
    }
  };

  const handleTestWebhook = async (webhook: Webhook) => {
    try {
      const response = await fetch(`/api/webhook-triggers/${webhook.id}/test`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: "Test webhook queued. Check delivery logs in a moment.",
        });
        // Refresh deliveries after a delay
        setTimeout(() => fetchDeliveries(webhook.id), 2000);
      } else {
        toast({
          title: "Error",
          description: "Failed to send test webhook",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error sending test webhook:", error);
      toast({
        title: "Error",
        description: "Failed to send test webhook",
        variant: "destructive",
      });
    }
  };

  const copySecret = (secret: string) => {
    navigator.clipboard.writeText(secret);
    toast({
      title: "Copied",
      description: "Secret copied to clipboard",
    });
  };

  const toggleDeliveries = (webhookId: number) => {
    if (expandedWebhookId === webhookId) {
      setExpandedWebhookId(null);
    } else {
      setExpandedWebhookId(webhookId);
      if (!deliveries[webhookId]) {
        fetchDeliveries(webhookId);
      }
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "SUCCESS":
        return "text-green-600 bg-green-50";
      case "FAILED":
        return "text-red-600 bg-red-50";
      case "PROCESSING":
      case "RETRYING":
        return "text-yellow-600 bg-yellow-50";
      default:
        return "text-gray-600 bg-gray-50";
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <p>Loading webhooks...</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">Webhooks</h1>
          <p className="text-gray-600 mt-2">
            Configure webhooks to receive real-time notifications for booking events
          </p>
        </div>
        <Button onClick={() => setCreateDialogOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Create Webhook
        </Button>
      </div>

      {webhooks.length === 0 ? (
        <div className="border-2 border-dashed rounded-lg p-12 text-center">
          <p className="text-gray-500 mb-4">No webhooks configured yet</p>
          <Button onClick={() => setCreateDialogOpen(true)}>Create your first webhook</Button>
        </div>
      ) : (
        <div className="space-y-4">
          {webhooks.map((webhook) => (
            <div key={webhook.id} className="border rounded-lg p-6 bg-white shadow-sm">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-semibold text-lg">{webhook.subscriberUrl}</h3>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        webhook.active ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {webhook.active ? "Active" : "Inactive"}
                    </span>
                  </div>

                  <div className="text-sm text-gray-600 space-y-1">
                    <p>
                      <span className="font-medium">Event:</span> {webhook.eventType}
                    </p>
                    {webhook.eventTypeId && (
                      <p>
                        <span className="font-medium">Event Type:</span>{" "}
                        {eventTypes.find((et) => et.id === webhook.eventTypeId)?.title || webhook.eventTypeId}
                      </p>
                    )}
                    <p>
                      <span className="font-medium">Created:</span>{" "}
                      {format(new Date(webhook.createdAt), "MMM dd, yyyy")}
                    </p>
                  </div>

                  {webhook.secret && (
                    <div className="mt-3 flex items-center gap-2">
                      <code className="text-xs bg-gray-100 px-2 py-1 rounded font-mono">
                        {webhook.secret.substring(0, 20)}...
                      </code>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copySecret(webhook.secret!)}
                      >
                        <Copy className="w-3 h-3" />
                      </Button>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleTestWebhook(webhook)}
                  >
                    <Send className="w-4 h-4 mr-1" />
                    Test
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleToggleActive(webhook)}
                  >
                    {webhook.active ? (
                      <PowerOff className="w-4 h-4" />
                    ) : (
                      <Power className="w-4 h-4" />
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSelectedWebhook(webhook);
                      setDeleteDialogOpen(true);
                    }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Delivery logs section */}
              <div className="mt-4 border-t pt-4">
                <button
                  onClick={() => toggleDeliveries(webhook.id)}
                  className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-gray-900"
                >
                  {expandedWebhookId === webhook.id ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                  Delivery Logs
                </button>

                {expandedWebhookId === webhook.id && (
                  <div className="mt-4">
                    {loadingDeliveries[webhook.id] ? (
                      <p className="text-sm text-gray-500">Loading deliveries...</p>
                    ) : deliveries[webhook.id]?.length === 0 ? (
                      <p className="text-sm text-gray-500">No delivery attempts yet</p>
                    ) : (
                      <div className="space-y-2 max-h-96 overflow-y-auto">
                        {deliveries[webhook.id]?.map((delivery) => (
                          <div
                            key={delivery.id}
                            className="border rounded p-3 text-sm bg-gray-50"
                          >
                            <div className="flex items-center justify-between mb-2">
                              <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(delivery.status)}`}>
                                {delivery.status}
                              </span>
                              <span className="text-xs text-gray-500">
                                Attempt {delivery.attempt}
                              </span>
                            </div>
                            {delivery.responseCode && (
                              <p className="text-xs text-gray-600">
                                Response: {delivery.responseCode}
                              </p>
                            )}
                            {delivery.errorMessage && (
                              <p className="text-xs text-red-600 mt-1">
                                {delivery.errorMessage}
                              </p>
                            )}
                            <p className="text-xs text-gray-500 mt-2">
                              {format(new Date(delivery.createdAt), "MMM dd, yyyy HH:mm:ss")}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Webhook Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Webhook</DialogTitle>
            <DialogDescription>
              Configure a webhook to receive notifications for booking events
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label htmlFor="subscriberUrl">Subscriber URL</Label>
              <Input
                id="subscriberUrl"
                type="url"
                placeholder="https://your-domain.com/webhook"
                value={newWebhook.subscriberUrl}
                onChange={(e) =>
                  setNewWebhook({ ...newWebhook, subscriberUrl: e.target.value })
                }
              />
            </div>

            <div>
              <Label htmlFor="eventType">Event Type</Label>
              <Select
                value={newWebhook.eventType}
                onValueChange={(value) =>
                  setNewWebhook({ ...newWebhook, eventType: value as WebhookEventType })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(WebhookEventType).map((event) => (
                    <SelectItem key={event} value={event}>
                      {event}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="eventTypeFilter">Event Type Filter (Optional)</Label>
              <Select
                value={newWebhook.eventTypeId?.toString() || "all"}
                onValueChange={(value) =>
                  setNewWebhook({
                    ...newWebhook,
                    eventTypeId: value === "all" ? null : parseInt(value),
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="All event types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All event types</SelectItem>
                  {eventTypes.map((et) => (
                    <SelectItem key={et.id} value={et.id.toString()}>
                      {et.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="active"
                checked={newWebhook.active}
                onCheckedChange={(checked) =>
                  setNewWebhook({ ...newWebhook, active: checked })
                }
              />
              <Label htmlFor="active">Active</Label>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateWebhook} disabled={creating}>
              {creating ? "Creating..." : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Webhook Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Webhook</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this webhook? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>

          {selectedWebhook && (
            <div className="bg-gray-50 p-4 rounded">
              <p className="text-sm font-medium">{selectedWebhook.subscriberUrl}</p>
              <p className="text-sm text-gray-600">{selectedWebhook.eventType}</p>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteWebhook} disabled={deleting}>
              {deleting ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

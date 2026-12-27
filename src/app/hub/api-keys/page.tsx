/**
 * API Keys Management Page
 *
 * Allows users to:
 * - List all their API keys
 * - Create new API keys with scoped permissions
 * - Revoke existing API keys
 * - View usage statistics
 */

'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { API_KEY_SCOPES, type ApiKeyScope } from '@/lib/api-key';
import { useToast } from '@/components/ui/use-toast';

interface ApiKey {
  id: string;
  name: string;
  scopes: string[];
  expiresAt: string | null;
  lastUsedAt: string | null;
  createdAt: string;
}

export default function ApiKeysPage() {
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newKeyData, setNewKeyData] = useState<{
    name: string;
    scopes: string[];
    expiresInDays?: number;
  }>({
    name: '',
    scopes: [],
  });
  const [createdKey, setCreatedKey] = useState<string | null>(null);
  const { toast } = useToast();

  // Fetch API keys
  useEffect(() => {
    fetchApiKeys();
  }, []);

  const fetchApiKeys = async () => {
    try {
      const response = await fetch('/api/v2/api-keys'); // This endpoint would need to be created
      if (response.ok) {
        const data = await response.json();
        setApiKeys(data.data || []);
      }
    } catch (error) {
      console.error('Error fetching API keys:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateKey = async () => {
    if (!newKeyData.name || newKeyData.scopes.length === 0) {
      toast({
        title: 'Validation Error',
        description: 'Please provide a name and select at least one scope',
        variant: 'destructive',
      });
      return;
    }

    try {
      const response = await fetch('/api/v2/api-keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newKeyData.name,
          scopes: newKeyData.scopes,
          ...(newKeyData.expiresInDays && {
            expiresAt: new Date(
              Date.now() + newKeyData.expiresInDays * 24 * 60 * 60 * 1000
            ).toISOString(),
          }),
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setCreatedKey(data.rawKey);
        setApiKeys([data.apiKey, ...apiKeys]);
        setNewKeyData({ name: '', scopes: [] });
        toast({
          title: 'API Key Created',
          description: 'Your new API key has been created successfully',
        });
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to create API key',
        variant: 'destructive',
      });
    }
  };

  const handleRevokeKey = async (keyId: string) => {
    if (!confirm('Are you sure you want to revoke this API key? This action cannot be undone.')) {
      return;
    }

    try {
      const response = await fetch(`/api/v2/api-keys/${keyId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setApiKeys(apiKeys.filter((key) => key.id !== keyId));
        toast({
          title: 'API Key Revoked',
          description: 'The API key has been revoked successfully',
        });
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to revoke API key',
        variant: 'destructive',
      });
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: 'Copied',
      description: 'API key copied to clipboard',
    });
  };

  const toggleScope = (scope: string) => {
    if (newKeyData.scopes.includes(scope)) {
      setNewKeyData({
        ...newKeyData,
        scopes: newKeyData.scopes.filter((s) => s !== scope),
      });
    } else {
      setNewKeyData({
        ...newKeyData,
        scopes: [...newKeyData.scopes, scope],
      });
    }
  };

  return (
    <div className="container mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">API Keys</h1>
        <p className="text-muted-foreground mt-2">
          Manage your API keys for programmatic access to BookMe
        </p>
      </div>

      <div className="mb-6">
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>Create New API Key</Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create New API Key</DialogTitle>
              <DialogDescription>
                Generate a new API key with specific permissions. Keep it secure - you&apos;ll only see it once!
              </DialogDescription>
            </DialogHeader>

            {createdKey ? (
              <div className="space-y-4">
                <div>
                  <Label>Your new API key (copy it now)</Label>
                  <div className="flex gap-2 mt-2">
                    <Input value={createdKey} readOnly className="font-mono text-sm" />
                    <Button onClick={() => copyToClipboard(createdKey)}>Copy</Button>
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">
                    Make sure to copy your API key now. You won&apos;t be able to see it again!
                  </p>
                </div>
                <DialogFooter>
                  <Button
                    onClick={() => {
                      setCreatedKey(null);
                      setIsCreateDialogOpen(false);
                    }}
                  >
                    Done
                  </Button>
                </DialogFooter>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    placeholder="My API Key"
                    value={newKeyData.name}
                    onChange={(e) => setNewKeyData({ ...newKeyData, name: e.target.value })}
                  />
                </div>

                <div>
                  <Label>Permissions (Scopes)</Label>
                  <div className="grid grid-cols-2 gap-3 mt-2">
                    {Object.entries(API_KEY_SCOPES).map(([key, scope]) => (
                      <div key={scope} className="flex items-center space-x-2">
                        <Checkbox
                          id={scope}
                          checked={newKeyData.scopes.includes(scope)}
                          onCheckedChange={() => toggleScope(scope)}
                        />
                        <label
                          htmlFor={scope}
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                        >
                          {scope}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <Label htmlFor="expires">Expires in (days, optional)</Label>
                  <Input
                    id="expires"
                    type="number"
                    placeholder="365"
                    value={newKeyData.expiresInDays || ''}
                    onChange={(e) =>
                      setNewKeyData({
                        ...newKeyData,
                        expiresInDays: e.target.value ? parseInt(e.target.value) : undefined,
                      })
                    }
                  />
                </div>

                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleCreateKey}>Create API Key</Button>
                </DialogFooter>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4">
        {loading ? (
          <p>Loading...</p>
        ) : apiKeys.length === 0 ? (
          <Card>
            <CardContent className="pt-6">
              <p className="text-center text-muted-foreground">
                No API keys yet. Create one to get started.
              </p>
            </CardContent>
          </Card>
        ) : (
          apiKeys.map((key) => (
            <Card key={key.id}>
              <CardHeader>
                <CardTitle className="text-lg">{key.name}</CardTitle>
                <CardDescription>
                  Created {new Date(key.createdAt).toLocaleDateString()}
                  {key.lastUsedAt &&
                    ` • Last used ${new Date(key.lastUsedAt).toLocaleDateString()}`}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {key.scopes.map((scope) => (
                    <span
                      key={scope}
                      className="px-2 py-1 bg-secondary text-secondary-foreground rounded text-xs"
                    >
                      {scope}
                    </span>
                  ))}
                </div>
                {key.expiresAt && (
                  <p className="text-sm text-muted-foreground mt-2">
                    Expires {new Date(key.expiresAt).toLocaleDateString()}
                  </p>
                )}
              </CardContent>
              <CardFooter>
                <Button variant="destructive" size="sm" onClick={() => handleRevokeKey(key.id)}>
                  Revoke
                </Button>
              </CardFooter>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

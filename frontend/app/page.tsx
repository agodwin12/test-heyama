"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { objectsApi, ObjectType } from "@/lib/api"
import { getSocket } from "@/lib/socket"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { toast } from "@/hooks/use-toast"
import { Trash2, Plus } from "lucide-react"
import CreateObjectDialog from "@/components/create-object-dialog"

export default function Home() {
    const [objects, setObjects] = useState<ObjectType[]>([])
    const [loading, setLoading] = useState(true)
    const [isCreateOpen, setIsCreateOpen] = useState(false)

    useEffect(() => {
        loadObjects()

        // Initialize Socket.IO for real-time updates
        const socket = getSocket()

        socket.on("objectCreated", (newObject: ObjectType) => {
            console.log("New object received:", newObject)
            setObjects((prev) => [newObject, ...prev])
            toast({
                title: "New Object Added",
                description: "A new object has been created.",
            })
        })

        socket.on("objectDeleted", (deletedId: string) => {
            console.log("Object deleted:", deletedId)
            setObjects((prev) => prev.filter((obj) => obj._id !== deletedId))
            toast({
                title: "Object Deleted",
                description: "An object has been removed.",
            })
        })

        return () => {
            socket.off("objectCreated")
            socket.off("objectDeleted")
        }
    }, [])

    const loadObjects = async () => {
        try {
            const data = await objectsApi.getAll()
            setObjects(data)
        } catch (error) {
            console.error("Error loading objects:", error)
            toast({
                variant: "destructive",
                title: "Error",
                description: "Failed to load objects.",
            })
        } finally {
            setLoading(false)
        }
    }

    const handleDelete = async (id: string, title: string) => {
        if (!confirm(`Are you sure you want to delete "${title}"?`)) {
            return
        }

        try {
            await objectsApi.delete(id)
            setObjects((prev) => prev.filter((obj) => obj._id !== id))
            toast({
                title: "Success",
                description: "Object deleted successfully.",
            })
        } catch (error) {
            console.error("Error deleting object:", error)
            toast({
                variant: "destructive",
                title: "Error",
                description: "Failed to delete object.",
            })
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p className="text-lg text-muted-foreground">Loading...</p>
            </div>
        )
    }

    return (
        <main className="min-h-screen bg-background">
            <div className="container mx-auto px-4 py-8">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-4xl font-bold">Objects Collection</h1>
                        <p className="text-muted-foreground mt-2">
                            Manage your collection of objects
                        </p>
                    </div>
                    <Button onClick={() => setIsCreateOpen(true)} size="lg">
                        <Plus className="mr-2 h-5 w-5" />
                        Create Object
                    </Button>
                </div>

                {objects.length === 0 ? (
                    <div className="text-center py-12">
                        <p className="text-lg text-muted-foreground mb-4">
                            No objects yet. Create your first one!
                        </p>
                        <Button onClick={() => setIsCreateOpen(true)}>
                            <Plus className="mr-2 h-4 w-4" />
                            Create Object
                        </Button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {objects.map((object) => (
                            <Card key={object._id} className="overflow-hidden">
                                <div className="relative h-48 w-full bg-muted">
                                    <Image
                                        src={object.imageUrl}
                                        alt={object.title}
                                        fill
                                        className="object-cover"
                                    />
                                </div>
                                <CardHeader>
                                    <CardTitle>{object.title}</CardTitle>
                                    <CardDescription>
                                        {new Date(object.createdAt).toLocaleDateString()}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm text-muted-foreground line-clamp-3">
                                        {object.description}
                                    </p>
                                </CardContent>
                                <CardFooter>
                                    <Button
                                        variant="destructive"
                                        size="sm"
                                        onClick={() => handleDelete(object._id, object.title)}
                                        className="w-full"
                                    >
                                        <Trash2 className="mr-2 h-4 w-4" />
                                        Delete
                                    </Button>
                                </CardFooter>
                            </Card>
                        ))}
                    </div>
                )}
            </div>

            <CreateObjectDialog
                open={isCreateOpen}
                onOpenChange={setIsCreateOpen}
                onSuccess={() => {
                    loadObjects()
                    setIsCreateOpen(false)
                }}
            />
        </main>
    )
}

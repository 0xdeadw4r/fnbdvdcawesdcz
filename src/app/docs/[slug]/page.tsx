"use client"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import ReactMarkdown from "react-markdown"
import { Button } from "@/components/ui/button"
import { Loader2, ArrowLeft, Calendar, User, Eye } from "lucide-react"

interface Article {
    _id: string
    title: string
    content: string
    category: string
    updatedAt: string
    views: number
}

export default function ArticlePage() {
    const params = useParams()
    const [article, setArticle] = useState<Article | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    useEffect(() => {
        const fetchArticle = async () => {
            try {
                const res = await fetch(`/api/docs/${params.slug}`)
                const data = await res.json()
                if (data.success) {
                    setArticle(data.article)
                } else {
                    setError("Article not found")
                }
            } catch (error) {
                setError("Failed to load article")
            } finally {
                setLoading(false)
            }
        }
        if (params.slug) {
            fetchArticle()
        }
    }, [params.slug])

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        )
    }

    if (error || !article) {
        return (
            <div className="container max-w-3xl mx-auto py-12 px-4 text-center">
                <h1 className="text-2xl font-bold mb-4">404 - Article Not Found</h1>
                <p className="text-muted-foreground mb-8">The article you are looking for does not exist or has been removed.</p>
                <Link href="/docs">
                    <Button variant="outline">Back to Documentation</Button>
                </Link>
            </div>
        )
    }

    return (
        <div className="container max-w-4xl mx-auto py-12 px-4">
            <Link href="/docs" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-8 transition-colors">
                <ArrowLeft className="h-4 w-4 mr-1" />
                Back to Docs
            </Link>

            <article className="prose prose-zinc dark:prose-invert max-w-none">
                <div className="mb-8 border-b pb-8">
                    <div className="flex items-center gap-2 text-sm text-primary font-medium mb-3">
                        <span className="bg-primary/10 px-2 py-1 rounded-md">{article.category}</span>
                    </div>
                    <h1 className="text-4xl font-bold tracking-tight mb-4">{article.title}</h1>
                    <div className="flex items-center text-sm text-muted-foreground gap-4">
                        <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {new Date(article.updatedAt).toLocaleDateString()}
                        </span>
                        <span className="flex items-center gap-1">
                            <Eye className="h-3 w-3" />
                            {article.views} views
                        </span>
                    </div>
                </div>

                <div className="markdown-content prose prose-zinc dark:prose-invert max-w-none 
                        prose-headings:font-bold prose-headings:tracking-tight 
                        prose-h1:text-3xl prose-h1:mb-4
                        prose-h2:text-2xl prose-h2:mt-8 prose-h2:mb-4 prose-h2:border-b prose-h2:pb-2
                        prose-h3:text-xl prose-h3:mt-6 prose-h3:mb-2
                        prose-p:leading-7 prose-p:my-4
                        prose-a:text-primary prose-a:no-underline hover:prose-a:underline
                        prose-code:bg-muted prose-code:px-1 prose-code:py-0.5 prose-code:rounded prose-code:before:content-none prose-code:after:content-none
                        prose-pre:bg-muted/50 prose-pre:border
                        prose-li:my-1
                        prose-img:rounded-md prose-img:border">
                    <ReactMarkdown>{article.content}</ReactMarkdown>
                </div>
            </article>
        </div>
    )
}

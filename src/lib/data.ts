export interface Review {
    id: string
    productId: string
    userName: string
    rating: number
    comment: string
    date: string
    status: 'pending' | 'approved' | 'rejected'
    reply?: string
    isPinned?: boolean
}

export interface Product {
    id: string
    name: string
    price: number
    monthlyPrice?: number
    lifetimePrice?: number
    description: string
    image?: string
    images?: string[]
    category: string
    categoryName?: string
    features: string[]
    isFeatured?: boolean
    isNew?: boolean
    reviews?: Review[]
    status?: 'active' | 'draft' | 'archived' | 'out_of_stock'
    type?: 'product' | 'bundle'
    bundleItems?: { productId: string, name?: string, image?: string, quantity: number }[]
    upsellProducts?: string[]
}

export const products: Product[] = [
    {
        id: "1",
        name: ".p9th Forensic Pro",
        price: 0,
        description: "Advanced forensic scanning for deep system integrity verification.",
        image: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=2070&auto=format&fit=crop",
        category: "forensic",
        features: ["Deep Scan", "Registry Analysis", "Network Fingerprinting"],
        isFeatured: true,
    }
]

export const categories = [
    {
        name: "Forensic Tools",
        image: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=2070&auto=format&fit=crop",
        slug: "forensic",
    }
]

export const testimonials = [
    {
        id: 1,
        name: "Security Lead",
        role: "Forensic Analyst",
        content: ".p9th provides unmatched depth in system integrity verification.",
        avatar: "https://randomuser.me/api/portraits/men/1.jpg",
    }
]

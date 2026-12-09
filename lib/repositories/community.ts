
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

import type {
    CommunityCategory,
    CommunityPost,
    CommunityComment,
} from "@/data/mockCommunity";

export type RealCommunityComment = CommunityComment & {
    authorId: string;
};

export type RealCommunityPost = Omit<CommunityPost, "comments"> & {
    authorId: string;
    isLiked: boolean;
    comments: RealCommunityComment[];
};

type CommentRow = {
    id: string;
    author_id: string;
    author: string;
    initials: string;
    text: string;
    created_at: string;
};

type FeedRow = {
    id: string;
    author_id: string;
    author: string;
    business: string;
    initials: string;
    avatar_color: string;
    category: CommunityCategory;
    title: string;
    content: string;
    created_at: string;
    likes: number;
    is_liked: boolean;
    comments: CommentRow[];
};

// Paylaşım tarihini okunabilir biçime dönüştürür.
function formatTime(value: string): string {
    const date = new Date(value);

    const minutes = Math.max(
        0,
        Math.floor(
            (Date.now() - date.getTime()) / 60000
        )
    );

    if (minutes < 1) return "Az önce";
    if (minutes < 60) return `${minutes} dakika önce`;

    const hours = Math.floor(minutes / 60);

    if (hours < 24) return `${hours} saat önce`;

    const days = Math.floor(hours / 24);

    if (days === 1) return "Dün";
    if (days < 7) return `${days} gün önce`;

    return date.toLocaleDateString("tr-TR");
}

// Oturumdaki kullanıcıyı doğrular.
async function getAuthenticatedUser() {
    const supabase = createSupabaseBrowserClient();

    const {
        data: { user },
        error,
    } = await supabase.auth.getUser();

    if (error || !user) {
        throw new Error("Bu işlem için giriş yapmalısın.");
    }

    return { supabase, user };
}

// Topluluk gönderilerini getirir.
export async function getCommunityFeed():
    Promise<RealCommunityPost[]> {

    const supabase = createSupabaseBrowserClient();

    const { data, error } = await supabase.rpc(
        "get_community_feed"
    );

    if (error) throw error;

    return ((data ?? []) as FeedRow[]).map((row) => ({
        id: row.id,
        authorId: row.author_id,
        author: row.author,
        business: row.business,
        initials: row.initials,
        avatarColor: row.avatar_color,
        category: row.category,
        title: row.title,
        content: row.content,
        time: formatTime(row.created_at),
        likes: Number(row.likes),
        isLiked: row.is_liked,

        comments: (row.comments ?? []).map((comment) => ({
            id: comment.id,
            authorId: comment.author_id,
            author: comment.author,
            initials: comment.initials,
            text: comment.text,
            time: formatTime(comment.created_at),
        })),
    }));
}

// Yeni gönderi oluşturur.
export async function createCommunityPost(
    title: string,
    content: string,
    category: CommunityCategory
) {
    const { supabase, user } =
        await getAuthenticatedUser();

    const cleanTitle = title.trim();
    const cleanContent = content.trim();

    if (!cleanTitle || cleanTitle.length > 150) {
        throw new Error("Geçerli bir başlık yazmalısın.");
    }

    if (!cleanContent || cleanContent.length > 5000) {
        throw new Error("Geçerli bir gönderi içeriği yazmalısın.");
    }

    const { error } = await supabase
        .from("community_posts")
        .insert({
            author_id: user.id,
            title: cleanTitle,
            content: cleanContent,
            category,
        });

    if (error) throw error;
}

// Gönderiyi beğenir veya beğeniyi geri alır.
export async function toggleCommunityLike(
    postId: string,
    isLiked: boolean
) {
    const { supabase, user } =
        await getAuthenticatedUser();

    if (isLiked) {
        const { error } = await supabase
            .from("community_likes")
            .delete()
            .eq("post_id", postId)
            .eq("user_id", user.id);

        if (error) throw error;
    } else {
        const { error } = await supabase
            .from("community_likes")
            .insert({
                post_id: postId,
                user_id: user.id,
            });

        if (error && error.code !== "23505") {
            throw error;
        }
    }
}

// Gönderiye yorum ekler.
export async function createCommunityComment(
    postId: string,
    content: string
) {
    const { supabase, user } =
        await getAuthenticatedUser();

    const cleanContent = content.trim();

    if (!cleanContent || cleanContent.length > 1000) {
        throw new Error("Geçerli bir yorum yazmalısın.");
    }

    const { error } = await supabase
        .from("community_comments")
        .insert({
            post_id: postId,
            author_id: user.id,
            content: cleanContent,
        });

    if (error) throw error;
}

// Kullanıcının kendi gönderisini siler.
export async function deleteCommunityPost(
    postId: string
) {
    const { supabase, user } =
        await getAuthenticatedUser();

    const { error } = await supabase
        .from("community_posts")
        .delete()
        .eq("id", postId)
        .eq("author_id", user.id)
        .select("id")
        .single();

    if (error) throw error;
}

// Kullanıcının kendi yorumunu siler.
export async function deleteCommunityComment(
    commentId: string
) {
    const { supabase, user } =
        await getAuthenticatedUser();

    const { error } = await supabase
        .from("community_comments")
        .delete()
        .eq("id", commentId)
        .eq("author_id", user.id)
        .select("id")
        .single();

    if (error) throw error;
}

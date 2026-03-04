import React, { createContext, useContext, useEffect, useState } from 'react';
import { db, storage } from '../config/firebase';
import { useAuth } from './AuthContext';
import {
    collection,
    query,
    onSnapshot,
    orderBy,
    addDoc,
    serverTimestamp,
    doc,
    setDoc,
    updateDoc,
    getDoc
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

const ChatContext = createContext();

export function useChat() {
    return useContext(ChatContext);
}

export function ChatProvider({ children }) {
    const { currentUser } = useAuth();
    const [messages, setMessages] = useState([]);
    const [users, setUsers] = useState([]);
    const [activeRoom, setActiveRoom] = useState('global');
    const [isTyping, setIsTyping] = useState({});

    // Fetch or setup global room
    useEffect(() => {
        if (!currentUser) return;

        // Listen to messages in the active room
        const q = query(
            collection(db, 'rooms', activeRoom, 'messages'),
            orderBy('createdAt', 'asc')
        );

        const unsubscribeMessages = onSnapshot(q, (snapshot) => {
            const msgs = [];
            snapshot.forEach((doc) => msgs.push({ id: doc.id, ...doc.data() }));
            setMessages(msgs);

            // Update last read receipt for current user
            if (msgs.length > 0) {
                updateReceipt(activeRoom, currentUser.uid);
            }
        });

        // Listen to typing status
        const roomRef = doc(db, 'rooms', activeRoom);
        const unsubscribeTyping = onSnapshot(roomRef, (docSnap) => {
            if (docSnap.exists() && docSnap.data().typing) {
                setIsTyping(docSnap.data().typing);
            } else {
                setIsTyping({});
            }
        });

        // Listen to users
        const usersQ = query(collection(db, 'users'));
        const unsubscribeUsers = onSnapshot(usersQ, (snapshot) => {
            const usrs = [];
            snapshot.forEach((doc) => usrs.push({ id: doc.id, ...doc.data() }));
            setUsers(usrs);
        });

        return () => {
            unsubscribeMessages();
            unsubscribeTyping();
            unsubscribeUsers();
        };
    }, [activeRoom, currentUser]);

    async function updateReceipt(roomId, userId) {
        if (!currentUser) return;
        const receiptRef = doc(db, 'rooms', roomId, 'receipts', userId);
        await setDoc(receiptRef, { lastRead: serverTimestamp() }, { merge: true });
    }

    async function sendMessage(text, file = null) {
        if (!text.trim() && !file) return;

        let fileUrl = null;
        let fileType = null;
        let fileName = null;

        if (file) {
            const storageRef = ref(storage, `chat/${activeRoom}/${Date.now()}_${file.name}`);
            const snapshot = await uploadBytes(storageRef, file);
            fileUrl = await getDownloadURL(snapshot.ref);
            fileType = file.type;
            fileName = file.name;
        }

        await addDoc(collection(db, 'rooms', activeRoom, 'messages'), {
            text,
            fileUrl,
            fileType,
            fileName,
            uid: currentUser.uid,
            displayName: currentUser.displayName || 'User',
            createdAt: serverTimestamp(),
        });

        // clear typing status after sending
        setTypingStatus(false);
    }

    async function setTypingStatus(isTypingUser) {
        if (!currentUser) return;
        const roomRef = doc(db, 'rooms', activeRoom);

        // Using merge to just update this user's typing status
        await setDoc(roomRef, {
            typing: {
                [currentUser.displayName || currentUser.uid]: isTypingUser ? Date.now() : null
            }
        }, { merge: true });
    }

    const value = {
        messages,
        users,
        activeRoom,
        setActiveRoom,
        sendMessage,
        setTypingStatus,
        isTyping
    };

    return (
        <ChatContext.Provider value={value}>
            {children}
        </ChatContext.Provider>
    );
}

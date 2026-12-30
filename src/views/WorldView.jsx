import React, { useState } from 'react';
import { Heart, MessageCircle, Send, UserPlus, UserCheck, Calendar, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { playTap } from '../utils/sound';

export default function WorldView() {
  const { state, toggleFollowFriend, toggleLikePost, sendChatMessage } = useApp();
  const [subTab, setSubTab] = useState('feed'); // feed | friends | chat
  const [selectedFriendId, setSelectedFriendId] = useState(state.friends[0]?.id || 'fr_zara');
  const [draft, setDraft] = useState('');

  const selectedFriend = state.friends.find((f) => f.id === selectedFriendId) || state.friends[0];
  const messages = state.chats?.[selectedFriendId] || [];

  const handleSend = () => {
    if (!draft.trim()) return;
    sendChatMessage(selectedFriendId, draft.trim());
    setDraft('');
  };

  const handleSendActiveFit = () => {
    const fit = state.activeOutfit || state.outfits[0];
    if (!fit) return;
    sendChatMessage(
      selectedFriendId,
      `Shared my fit: ${fit.name} (${fit.score}% harmony). Thoughts?`,
      { name: fit.name, occasion: fit.occasion }
    );
  };

  return (
    <div className="view-container">
      <div className="page-header">
        <div>
          <div className="eyebrow">Friends, Shared Closets & Style Chat</div>
          <h1 className="page-title" style={{ marginTop: 6 }}>World</h1>
        </div>
        <div className="segmented">
          <button className={`seg-btn ${subTab === 'feed' ? 'active' : ''}`} onClick={() => setSubTab('feed')}>
            Feed
          </button>
          <button className={`seg-btn ${subTab === 'friends' ? 'active' : ''}`} onClick={() => setSubTab('friends')}>
            Closets
          </button>
          <button className={`seg-btn ${subTab === 'chat' ? 'active' : ''}`} onClick={() => setSubTab('chat')}>
            Chat
          </button>
        </div>
      </div>

      {/* FEED */}
      {subTab === 'feed' && (
        <div className="two-col" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))' }}>
          {state.friends.map((fr) => {
            const liked = state.likedPosts?.includes(fr.id);
            return (
              <article key={fr.id} className="surface-card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{
                      width: 40, height: 40, borderRadius: '50%', background: fr.avatarColor,
                      color: '#FAF8F4', display: 'grid', placeItems: 'center', fontWeight: 700,
                    }}>
                      {fr.name[0]}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{fr.name}</div>
                      <div style={{ fontSize: '0.74rem', color: 'var(--ink-muted)' }}>{fr.handle} · {fr.city} · {fr.sharedFit.time}</div>
                    </div>
                  </div>
                  <button
                    className={`chip ${fr.following ? 'active' : ''}`}
                    style={{ fontSize: '0.74rem', padding: '5px 11px' }}
                    onClick={() => toggleFollowFriend(fr.id)}
                  >
                    {fr.following ? <UserCheck size={12} /> : <UserPlus size={12} />}
                    {fr.following ? 'Following' : 'Follow'}
                  </button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                  {fr.sharedFit.images.map((src, i) => (
                    <div key={i} style={{ aspectRatio: '3 / 4', borderRadius: 12, overflow: 'hidden', background: '#FAF8F4' }}>
                      <img src={src} alt="Shared look" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                  ))}
                </div>

                <div>
                  <div style={{ fontWeight: 700 }}>{fr.sharedFit.title}</div>
                  <p style={{ fontSize: '0.84rem', color: 'var(--ink-muted)', marginTop: 2 }}>{fr.sharedFit.caption}</p>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 10, borderTop: '1px solid var(--border)' }}>
                  <button
                    className="btn-ghost"
                    style={{ display: 'flex', alignItems: 'center', gap: 6, color: liked ? 'var(--accent)' : 'var(--ink-secondary)', fontSize: '0.84rem' }}
                    onClick={() => toggleLikePost(fr.id)}
                  >
                    <Heart size={16} fill={liked ? 'currentColor' : 'none'} />
                    {fr.sharedFit.likes}
                  </button>
                  <button
                    className="btn-ghost"
                    style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.84rem' }}
                    onClick={() => { playTap(); setSelectedFriendId(fr.id); setSubTab('chat'); }}
                  >
                    <MessageCircle size={16} />
                    Style Together
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* SHARED CLOSETS & CALENDARS */}
      {subTab === 'friends' && (
        <div className="three-col">
          {state.friends.map((fr) => (
            <div key={fr.id} className="surface-card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 46, height: 46, borderRadius: '50%', background: fr.avatarColor, color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: '1.1rem' }}>
                  {fr.name[0]}
                </div>
                <div>
                  <div style={{ fontWeight: 700 }}>{fr.name}</div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>{fr.season} · {fr.closetCount} pieces</div>
                </div>
              </div>
              <p style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>{fr.bio}</p>
              <div className="tint-card" style={{ padding: 12 }}>
                <div className="eyebrow" style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 8 }}>
                  <Calendar size={12} /> Shared Week
                </div>
                {fr.calendarPreview.map((d) => (
                  <div key={d.day} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', padding: '4px 0', borderBottom: '1px solid var(--border)' }}>
                    <strong>{d.day}</strong>
                    <span style={{ color: 'var(--ink-muted)' }}>{d.look}</span>
                  </div>
                ))}
              </div>
              <button className="btn btn-secondary btn-sm" onClick={() => { setSelectedFriendId(fr.id); setSubTab('chat'); }}>
                <MessageCircle size={14} /> Open Chat
              </button>
            </div>
          ))}
        </div>
      )}

      {/* CHAT */}
      {subTab === 'chat' && (
        <div className="two-col" style={{ gridTemplateColumns: '260px 1fr' }}>
          <div className="surface-card" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
            {state.friends.map((fr) => (
              <button
                key={fr.id}
                onClick={() => { playTap(); setSelectedFriendId(fr.id); }}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px',
                  borderRadius: 12, textAlign: 'left',
                  background: selectedFriendId === fr.id ? 'var(--bg-elevated)' : 'transparent',
                }}
              >
                <div style={{ width: 34, height: 34, borderRadius: '50%', background: fr.avatarColor, color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 700 }}>
                  {fr.name[0]}
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.86rem' }}>{fr.name}</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--ink-muted)' }}>{fr.handle}</div>
                </div>
              </button>
            ))}
          </div>

          <section className="surface-card" style={{ display: 'flex', flexDirection: 'column', minHeight: 460 }}>
            <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 700 }}>{selectedFriend?.name}</div>
                <div style={{ fontSize: '0.74rem', color: 'var(--ink-muted)' }}>{selectedFriend?.season} · {selectedFriend?.city}</div>
              </div>
              <button className="btn btn-secondary btn-sm" onClick={handleSendActiveFit}>
                <Sparkles size={14} /> Send My Active Fit
              </button>
            </div>

            <div style={{ flex: 1, padding: 18, display: 'flex', flexDirection: 'column', gap: 10, overflowY: 'auto' }}>
              {messages.map((m) => (
                <div
                  key={m.id}
                  style={{
                    alignSelf: m.sender === 'me' ? 'flex-end' : 'flex-start',
                    maxWidth: '78%',
                    padding: '10px 14px',
                    borderRadius: 16,
                    background: m.sender === 'me' ? 'var(--cta-bg)' : 'var(--bg-elevated)',
                    color: m.sender === 'me' ? 'var(--cta-fg)' : 'var(--ink)',
                    fontSize: '0.88rem',
                  }}
                >
                  {m.outfitRef && (
                    <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.08em', opacity: 0.75, marginBottom: 4 }}>
                      Shared Fit · {m.outfitRef.occasion}
                    </div>
                  )}
                  <div>{m.text}</div>
                  <div style={{ fontSize: '0.66rem', opacity: 0.62, marginTop: 4, textAlign: 'right' }}>{m.time}</div>
                </div>
              ))}
            </div>

            <div style={{ padding: 12, borderTop: '1px solid var(--border)', display: 'flex', gap: 8 }}>
              <input
                className="input"
                placeholder="Ask for styling feedback…"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              />
              <button className="btn btn-primary btn-sm" onClick={handleSend} aria-label="Send message">
                <Send size={15} />
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

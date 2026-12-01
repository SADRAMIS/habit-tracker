import React, { useState } from 'react';
import { api } from '../api';

export default function PaywallModal({ isOpen, onClose, featureName = "этой функции" }) {
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubscribe = async () => {
    setLoading(true);
    try {
      // 1. Запрашиваем ссылку у бэкенда
      const response = await api.getStarsInvoice();
      const { invoiceUrl } = response;

      // 2. Открываем окно оплаты Telegram
      if (window.Telegram?.WebApp?.openInvoice) {
        // Если открыто в Telegram Mini App
        window.Telegram.WebApp.openInvoice(invoiceUrl, (status) => {
          if (status === 'paid') {
            alert('Оплата прошла успешно! PRO активирован.');
            onClose();
            window.location.reload(); // Перезагружаем страницу, чтобы обновить интерфейс
          } else if (status === 'failed') {
            alert('Оплата не прошла.');
          }
          setLoading(false);
        });
      } else {
        // Если открыто в обычном браузере (на компьютере)
        window.open(invoiceUrl, '_blank');
        // Возвращаем кнопку в исходное состояние
        setLoading(false);
        // Примечание: в браузере мы не узнаем об успешной оплате без вебхуков,
        // поэтому пользователю придется самому обновить страницу после оплаты.
      }
    } catch (error) {
      console.error("Ошибка при создании инвойса", error);
      alert("Не удалось создать счет на оплату. Попробуйте позже.");
      setLoading(false);
    }
  };

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <h2 style={{ marginTop: 0, color: '#333' }}>🌟 PRO Подписка</h2>
        <p style={{ color: '#666', lineHeight: '1.5' }}>
          Вы достигли лимита для <b>{featureName}</b>.
          Оформите PRO, чтобы снять все ограничения, получить доступ к неограниченным карточкам, книгам и расширенной аналитике!
        </p>

        <div style={styles.priceBox}>
          <span style={{ fontSize: '24px', fontWeight: 'bold' }}>100 ⭐</span>
          <span style={{ fontSize: '14px', color: '#888' }}> (Telegram Stars)</span>
        </div>

        <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
          <button
            onClick={onClose}
            style={{ flex: 1, padding: '12px', borderRadius: '8px', border: '1px solid #ccc', background: 'white', cursor: 'pointer' }}
          >
            Позже
          </button>
          <button
            onClick={handleSubscribe}
            disabled={loading}
            style={{ flex: 2, padding: '12px', borderRadius: '8px', border: 'none', background: '#0088cc', color: 'white', fontWeight: 'bold', cursor: loading ? 'not-allowed' : 'pointer' }}
          >
            {loading ? 'Загрузка...' : 'Оформить Pro'}
          </button>
        </div>
      </div>
    </div>
  );
}

// Простые стили (можно потом перенести в CSS)
const styles = {
  overlay: {
    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex',
    justifyContent: 'center', alignItems: 'center', zIndex: 1000
  },
  modal: {
    background: 'white', padding: '30px', borderRadius: '16px',
    maxWidth: '400px', width: '90%', textAlign: 'center',
    boxShadow: '0 10px 25px rgba(0,0,0,0.2)'
  },
  priceBox: {
    background: '#f0f8ff', padding: '15px', borderRadius: '12px',
    marginTop: '20px', border: '1px solid #b3d9ff'
  }
};
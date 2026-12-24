# contact/serializers.py
from rest_framework import serializers
from .models import ContactMessage

class ContactMessageSerializer(serializers.ModelSerializer):
    """
    Serializer pour les messages de contact
    """
    class Meta:
        model = ContactMessage
        fields = '__all__'
        read_only_fields = ['id', 'status', 'created_at', 'read_at', 'ip_address']


class ContactMessageCreateSerializer(serializers.ModelSerializer):
    """
    Serializer pour créer un message de contact (formulaire public)
    """
    class Meta:
        model = ContactMessage
        fields = ['name', 'email', 'phone', 'subject', 'message', 'mission_type']
    
    def validate_name(self, value):
        value = (value or '').strip()
        if len(value) < 2:
            raise serializers.ValidationError("Le nom doit contenir au moins 2 caractères.")
        return value

    DISPOSABLE_DOMAINS = {
        'yopmail.com', 'tempmail.com', 'guerrillamail.com', 'mailinator.com',
        'throwaway.email', 'temp-mail.org', 'fakeinbox.com', 'sharklasers.com',
        'guerrillamailblock.com', 'grr.la', 'dispostable.com', 'trashmail.com',
        'trashmail.me', 'trashmail.net', 'maildrop.cc', 'mailnesia.com',
        'tempail.com', 'tempr.email', 'discard.email', 'discardmail.com',
        'jetable.org', 'getairmail.com', 'meltmail.com', 'harakirimail.com',
        '10minutemail.com', 'minutemail.com', 'emailondeck.com',
        'crazymailing.com', 'tmail.ws', 'armyspy.com', 'dayrep.com',
        'einrot.com', 'fleckens.hu', 'gustr.com', 'jourrapide.com',
        'rhyta.com', 'superrito.com', 'teleworm.us',
    }

    def validate_email(self, value):
        if not value or '@' not in value:
            raise serializers.ValidationError("Email invalide.")
        value = value.lower().strip()
        domain = value.rsplit('@', 1)[-1]
        if domain in self.DISPOSABLE_DOMAINS:
            raise serializers.ValidationError("Les adresses email temporaires ne sont pas acceptées.")
        return value

    def validate_subject(self, value):
        value = (value or '').strip()
        if len(value) < 3:
            raise serializers.ValidationError("Le sujet doit contenir au moins 3 caractères.")
        return value

    def validate_message(self, value):
        """
        Vérifie que le message n'est pas trop court
        """
        value = (value or '').strip()
        if len(value) < 10:
            raise serializers.ValidationError(
                "Le message doit contenir au moins 10 caractères."
            )
        return value

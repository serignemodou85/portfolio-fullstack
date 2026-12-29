# experience/models.py
from django.db import models
from django.conf import settings
from cloudinary.models import CloudinaryField
from portfolio_backend.validators import validate_image_file

class Experience(models.Model):
    """
    Modèle pour les expériences professionnelles
    """
    EXPERIENCE_TYPE = [
        ('work', 'Expérience professionnelle'),
        ('education', 'Formation'),
        ('certification', 'Certification'),
    ]
    
    type = models.CharField(
        max_length=20,
        choices=EXPERIENCE_TYPE,
        verbose_name="Type",
        db_index=True
    )
    title = models.CharField(max_length=200, verbose_name="Poste/Diplôme")
    company = models.CharField(max_length=200, verbose_name="Entreprise/École")
    location = models.CharField(max_length=100, blank=True, null=True, verbose_name="Lieu")
    
    description = models.TextField(verbose_name="Description")
    
    start_date = models.DateField(verbose_name="Date de début", db_index=True)
    end_date = models.DateField(blank=True, null=True, verbose_name="Date de fin")
    is_current = models.BooleanField(default=False, verbose_name="En cours")
    
    company_logo = models.ImageField(
        upload_to='experience/logos/', 
        blank=True, 
        null=True,
        verbose_name="Logo entreprise",
        validators=[validate_image_file],
        max_length=255
    )

    certificate_file = CloudinaryField(
        folder='media/experience/certificates/',
        resource_type='raw',
        blank=True,
        null=True,
        overwrite=True,
        invalidate=True,
        verbose_name="Certificat (PDF/image)",
    )
    
    order = models.IntegerField(
        default=0,
        verbose_name="Ordre d'affichage"
    )
    is_archived = models.BooleanField(default=False, db_index=True, verbose_name="Archivé")
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='experiences'
    )
    
    class Meta:
        verbose_name = "Expérience"
        verbose_name_plural = "Expériences"
        ordering = ['-start_date']
    
    def __str__(self):
        return f"{self.title} - {self.company}"

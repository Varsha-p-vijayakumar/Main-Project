# Generated migration for adding status field to Session model

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('mentor', '0008_followup_reminder_fields'),
    ]

    operations = [
        migrations.AddField(
            model_name='session',
            name='status',
            field=models.CharField(
                choices=[('pending', 'Pending'), ('accepted', 'Accepted'), ('dismissed', 'Dismissed'), ('completed', 'Completed')],
                default='completed',
                max_length=20
            ),
        ),
    ]

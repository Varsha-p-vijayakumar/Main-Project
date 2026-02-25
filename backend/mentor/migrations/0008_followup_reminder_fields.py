from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('mentor', '0007_mentalhealthassessment'),
    ]

    operations = [
        migrations.AddField(
            model_name='followup',
            name='last_reminded_at',
            field=models.DateTimeField(blank=True, null=True),
        ),
        migrations.AddField(
            model_name='followup',
            name='reminder_count',
            field=models.PositiveIntegerField(default=0),
        ),
    ]

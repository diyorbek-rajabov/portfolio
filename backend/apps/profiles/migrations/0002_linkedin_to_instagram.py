from django.db import migrations


class Migration(migrations.Migration):
    dependencies = [
        ("profiles", "0001_initial"),
    ]

    operations = [
        migrations.RenameField(model_name="profile", old_name="linkedin_url", new_name="instagram_url"),
    ]

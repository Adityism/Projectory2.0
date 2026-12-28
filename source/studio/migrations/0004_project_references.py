from django.db import migrations


def revise(apps, schema_editor):
    entries = apps.get_model("studio", "Entry").objects.using(schema_editor.connection.alias)
    for slug, original in {'brand-identity': 'bluarmor', 'mobile-apps': 'bluarmor', 'whatsapp': 'agra-diesel', 'social-media-automation': 'amazon-listing-optimizer', 'crm': 'expenzo', 'saas-mvp': 'recall', 'conversion': 'finlin'}.items():
        entries.filter(section="services", slug=slug, attribution=original).update(attribution="")
    entries.filter(section="labs", slug="content-planner", summary='Turn one offer and a few brand details into an editable week of posts.').update(summary='Draft three posts for next week. Choose a tone, edit the captions and download them for review. Nothing is published.')


class Migration(migrations.Migration):
    dependencies = [("studio", "0003_optional_country")]
    operations = [migrations.RunPython(revise, migrations.RunPython.noop)]

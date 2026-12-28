from django import forms
from django.utils import timezone

from .models import Lead, Slot


class Brief(forms.ModelForm):
    services = forms.MultipleChoiceField(
        required=False, widget=forms.CheckboxSelectMultiple,
        choices=[
            (i, i)
            for i in [
                "Design",
                "Engineering",
                "Growth & SEO",
                "Automation",
                "Help me decide",
            ]
        ],
    )
    timeline = forms.ChoiceField(
        required=False,
        choices=[
            (x, x)
            for x in [
                "Flexible",
                "As soon as possible",
                "Within three months",
                "Later this year",
            ]
        ]
    )
    consent = forms.BooleanField(
        label="I agree to Projectory using these details to respond to my enquiry."
    )
    slot = forms.ModelChoiceField(
        queryset=Slot.objects.none(), required=False, empty_label="Arrange a time later"
    )
    company_url = forms.CharField(required=False, widget=forms.HiddenInput)

    class Meta:
        model = Lead
        fields = [
            "services",
            "name",
            "email",
            "company",
            "country",
            "phone",
            "website",
            "timeline",
            "brief",
            "attachment",
            "document",
            "slot",
        ]
        labels = {
            "name": "Your name",
            "email": "Email address",
            "brief": "What would you like to change?",
            "website": "Website (optional)",
            "company": "Company (optional)",
            "phone": "Phone with country code",
            "attachment": "Link to a brief (optional)",
        }
        widgets = {
            "brief": forms.Textarea(
                attrs={
                    "rows": 4,
                    "placeholder": "What are you working on? What would a good result look like?",
                }
            )
        }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields["country"].required = False
        for name, hint in {"name":"name","email":"email","phone":"tel","company":"organization","country":"country-name","website":"url"}.items():
            self.fields[name].widget.attrs["autocomplete"] = hint
        self.fields["slot"].queryset = Slot.objects.filter(
            lead__isnull=True, start__gt=timezone.now()
        ).order_by("start")

    def clean_document(self):
        file = self.cleaned_data.get("document")
        if file:
            if file.size > 4_000_000 or file.read(5) != b"%PDF-":
                raise forms.ValidationError("Choose a PDF under 4 MB.")
            file.seek(0)
            import uuid

            file.name = uuid.uuid4().hex + ".pdf"
        return file

    def clean_services(self):
        return ", ".join(self.cleaned_data["services"]) or "Help me decide"

    def clean_timeline(self):
        return self.cleaned_data.get("timeline") or "Flexible"

    def clean(self):
        data = super().clean()
        if data.get("company_url"):
            raise forms.ValidationError("Invalid submission.")
        if data.get("slot") and sum(c.isdigit() for c in data.get("phone", "")) < 7:
            self.add_error("phone", "Please include a phone number for your call.")
        return data

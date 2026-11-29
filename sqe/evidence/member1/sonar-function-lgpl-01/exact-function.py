def check_can_complete(self, raise_error: bool = True) -> bool:
    """Check if this shipment is able to be completed.

    Arguments:
        raise_error: If True, raise ValidationError if cannot complete
    """
    try:
        if self.shipment_date:
            # Shipment has already been sent!
            raise ValidationError(_('Shipment has already been sent'))

        if self.allocations.count() == 0:
            raise ValidationError(_('Shipment has no allocated stock items'))

        if (
            get_global_setting('SALESORDER_SHIPMENT_REQUIRES_CHECK')
            and not self.is_checked()
        ):
            raise ValidationError(
                _('Shipment must be checked before it can be completed')
            )

    except ValidationError as e:
        if raise_error:
            raise e
        else:
            return False

    return True


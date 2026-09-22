package com.push.flow.orders;

import com.push.flow.flow.OrderConfirmation;
import com.push.flow.db.goodesells.GoodsTombstone;
import com.push.flow.db.goodesells.Status;
import com.push.pushgram.objects.ListItemsDTO;
import java.util.ArrayList;
import java.util.List;

/**
 * Owns the per-draft flow that CheckoutDraft.process() used to run inline. One
 * call = prepare flags from the items, then resolve the final status. Mirrors the
 * original doFinalize() shape closely so the existing tests keep passing.
 */
public class CheckoutDraft {

  private final ListItemsDTO items;

  public CheckoutDraft(ListItemsDTO items) {
    this.items = items;
  }

  /**
   * Prepare + resolve in one shot, exactly like the old doFinalize() did.
   */
  public OrderConfirmation process(OrderConfirmation confirmation) {
    ShipmentProcessor processor = new ShipmentProcessor(items);
    processor.prepareShipment();
    processor.processShipment();
    return confirmation;
  }

  /**
   * Nested helper that matches the body of the old doFinalize() item loop plus the
   * status-resolution if/else chain. Kept nested so the two halves stay together and
   * nothing else in the system reaches in.
   */
  private static class ShipmentProcessor {

    private final ListItemsDTO items;
    private int goodsCancellable = 0;
    private int goodsCancelled = 0;
    private int goodsFrozen = 0;
    private int goodsBackordered = 0;

    ShipmentProcessor(ListItemsDTO items) {
      this.items = items;
    }

    /** Item loop from the old doFinalize(). */
    void prepareShipment() {
      if (items == null) {
        return;
      }
      for (ListItemsDTO.Item item : items) {
        if (item.getStatus() == GoodsTombstone.Status.CANCELLED) {
          item.cancel(); // sets status = CANCELLED (no-op if already CANCELLED)
          goodsCancellable++;
          goodsCancelled++;
        }
        if (item.getStatus() == GoodsTombstone.Status.FROZEN) {
          goodsFrozen++;
        }
        if (item.getStatus() == GoodsTombstone.Status.BACKORDERED) {
          goodsBackordered++;
        }
      }
    }

    /**
     * Status-resolution chain from the old doFinalize(), plus the guard that
     * drops out when the order is already FINALIZED / ACCEPTED / REJECTED.
     */
    void processShipment(Checkout checkout) {
      if (checkout.status == Status.FINALIZED
          || checkout.status == Status.ACCEPTED
          || checkout.status == Status.REJECTED) {
        return;
      }
      if (goodsCancellable > 0 && goodsCancelled > 0) {
        checkout.status = Status.REJECTED;
      } else if (goodsFrozen > 0) {
        checkout.status = Status.WAIT_FOR_STOCK;
      } else if (goodsBackordered > 0) {
        checkout.status = Status.WAIT_FOR_STOCK;
      } else {
        checkout.accept();
      }
    }
  }
}

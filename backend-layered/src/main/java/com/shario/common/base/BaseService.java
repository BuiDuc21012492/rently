package com.shario.common.base;

import java.util.Optional;

/**
 * Generic read contract for services that expose entity lookup internally.
 */
public interface BaseService<T, ID> {

    Optional<T> findById(ID id);
}
